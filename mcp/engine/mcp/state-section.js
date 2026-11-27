// src/mcp/state-section.ts —— MCP 服务器状态段（注入通道的数据源，见 src/context-inject.ts）。
//
// 为什么需要它：启停 MCP 只改变**请求里的工具 schema 块**，没有任何显式状态陈述。
// 所以在模型视角里，「配置了但被关掉」和「根本没配过」**完全等价** —— 它连"有哪些
// MCP server"都不知道，更不知道用户为每台 server 写了什么备注。
//
// **备注才是本项的真正价值**：备注输入框的 placeholder 就是
// 「例如：A 不可用时改用 B 兜底」—— 那是用户写给「未来的模型」的**决策提示**。
// 这类信息在任何工具 schema 里都拿不到：工具只暴露 `mcp__<server>__<tool>` 的名字与
// 参数，永远不会说「A 挂了改用 B」。所以「列出 server」只是载体。
//
// 范围：
//   - 分两档，判据全部可验证：
//       ① **可用**：配置上已启用 **且** 当前真实注册了未被停用的工具
//          （`liveEnabledToolCount > 0`；场景档案收窄与手动逐工具开关都会写停用表，这里如实扣减）。
//       ② **连着但工具全被停用**：当前注册了工具、但停用表把它们全扣光（`liveToolCount > 0`
//          而 `liveEnabledToolCount === 0`）。起列出来：它是"模型手上一条 MCP 工具
//          都没有，可 server 确实在跑"的唯一线索，而此前不列的理由（"留着只会谎报数量"）
//          随工具数一起作废了。
//     **掉线档（曾经连上、现在一个工具都没注册）删除**，理由：
//     "没连接的 mcp 注入上下文是垃圾信息，只有真启动的才需要注入上下文"。原来的动机是
//     防止模型把"配了但连不上"读成"本机没配"而去建议用户装一个 —— 但那个动机付的代价是：
//     每台正在重连 / 刚启动还没握完手 / 已经挂了的 server 都常驻一行，模型**一条工具也调不到**，
//     还要附一句"别当成缺失"的说明。两害相权，噪声更大。
//     ⚠️ 删掉的不只是这一行：**用户写在那台 server 上的备注也一起不到模型眼前了**
//     （备注行挂在 server 名下，server 不进段，备注就没有载体）。这正是原设计留着它的理由，
//     现在按用户要求接受这个代价 —— 要看备注请调 `mcp_manager_list`（它列全部已启用的 server）。
//   - 只列 **server 名 + 状态（②档）+ 备注**；**具体工具名绝不注入** ——
//     已启用 server 的工具本来就在模型自己的工具 schema 里（`mcp__<server>__<tool>`），
//     段里再列一遍是重复；模型按前缀就能对上号。
//   - **工具数不列**：模型不能凭"这台有 N 个工具"做任何事（能调哪些在它自己的
//     schema 里），而 17 B/台 × 每轮的开销是白付的。
//   - 无备注 → 只有名字（①档）或名字 + 状态（②档）。
//   - 不写「已启用」字样：能进段的都是已启用的，标状态是废话；②档则必须标，否则就是谎报。
//   - **两档都空才返回 `''`**（无 server 可讲时零 token 成本）。注意 的
//     「无备注就不发」已被同日的用户要求推翻，理由见 `renderMcpStateSection` 的注释。
//
// 一条**测不出来**的边界（写在这里免得后来者以为它是 bug）：宿主没有暴露"MCP 已连接"这个信号
// （插件清单只有 entryId / moduleName / enabled / fiberPhase），所以本模块只能读"工具有没有注册"。
// 而官方 dsh-mcp-client 在**掉线后不会立刻摘掉工具**：`maxAttempts: 10`、退避 500ms 翻倍到 30s，
// 约 2.5 分钟后才 `tools unregistered`；若把 `reconnect.enabled` 设为 false 则**永久保留**。
// 也就是说那个窗口内本段仍会把它算作①档（掉线档删除后这个窗口只会更长）。这不是判据写错，
// 是插件身份决定的观测上限。
//
// 同步性：`text()` 必须同步返回（renderPrompt 不接受 Promise），而 MCP 清单是异步读盘 →
// 与子智能体目录同构的 stale-while-revalidate（见 src/subagents/catalog.ts）。
import { CATALOG_CAP_DEFAULTS } from '../catalog-caps.js';
/** 段里最多列几台 server；超出部分只报数量。 */
export const DEFAULT_MCP_MAX_ENTRIES = CATALOG_CAP_DEFAULTS.mcp;
/**
 * 备注截断长度。界面上那两枚输入框（MCP 页与场景档案）用同一个数当字数上限，
 * 客户端镜像在 `42-shared-ui.js` 的 `MCP_NOTE_MAX` —— 改这里要一起改它。
 */
export const DEFAULT_MCP_NOTE_MAX_LENGTH = 300;
/**
 * 备注的固定前缀（模型侧口径：字段与段统一叫 user-hint / 用户提示）。
 *
 * 原为「备注：」，取「降低被读成指令的概率」——备注是自由文本，注入后**由插件背书**地到达模型。
 * 改叫 `user hint:` 是有意为之：它本来就该被读成**用户的决策提示**（「A 挂了改用 B」），
 * 而不是系统策略。威胁模型不变（内容由用户自己写、仅本机可写，属**自伤**而非被攻击），
 * 但前缀如实标明来源，模型据此权衡即可。
 */
export const MCP_NOTE_PREFIX = 'user hint: ';
/**
 * 备注压成单行（换行 → 空格）并截断。
 *
 * 导出给模型侧的 `mcp_manager_list` 复用：压制型预设下不注入时，那条工具
 * 是备注唯一的读取路径，两处的压行/截断口径必须一致，否则同一句备注在界面、段、工具里
 * 会是三个样子。
 */
export function normalizeMcpNote(value, maxLength) {
    const flat = String(value ?? '').replaceAll(/\s+/g, ' ').trim();
    if (!flat)
        return '';
    return flat.length <= maxLength ? flat : `${flat.slice(0, maxLength - 3)}...`;
}
/**
 * 渲染 MCP 状态段（纯函数，便于单独推理）。
 *
 * **整段的取舍**：
 * 只要有一台该说的 server 就发，不因为"没有备注"而整段省略。理由：
 *   - 这一域是**唯一**说明"这台机器上配了哪些 server、各自什么状态"的地方，而模型手里的工具表
 *     只说得出"我现在能调什么"。少了它，"连着但工具被关掉"与"根本没配过"在模型看来完全等价
 *     —— 那正是本模块存在的理由（见文件头）。
 *   - 代价已经不是问题：`how` 行按需发、权威声明只在替换时发之后，只有名字的那种段在上下文里
 *     只剩标题 + 一两行，且内容不变就不重发。
 *
 * 原第三档「曾经连上、现在不可用」被删，理由与代价见文件头。注意这与"删掉整段"是两件事 ——
 * 剩下的两档（可用 / 连着但工具全停）都是 server **此刻确实在跑**的，一条都调不到的那一档
 * 才是噪声。
 *
 * @param listToolVisible `mcp_manager_list` 在这个 agent 手里吗（尾句那个出口的前提）
 */
export function renderMcpStateSection(rows, opts = {}, listToolVisible = true, 
/**
 * 本会话停用的服务器名：这些行**整条不进段** —— 它们在别处也许可用，但在这个
 * 对话里模型一条工具都调不到，列出来只会让它去试。与 `disabled`（全局停用）同一处置。
 */
sessionDisabled = [], 
/**
 * 本会话逐工具的判定（键 = `server/tool`）：`off` = 本会话关掉，`on` = 本会话
 * 显式开着（越过全局停用表）。两者都参与「可用 / 连着但工具全停」的分档 —— 否则 A 会话
 * 把一台服务器的工具全关掉，状态段仍报它可用，模型会去调一条它手里没有的工具。
 */
sessionTools = { on: [], off: [] }, 
/**
 * 控制面工具（`tool_manager_switch`）在这个 agent 手里吗：截断尾句的中间档出口。
 * 与 `listToolVisible` 同一判据来源（按 agent）；缺席按在手里算 ——
 * 它出厂常驻，且模型自己关不掉它。
 */
controlVisible = true) {
    const maxEntries = opts.maxEntries ?? DEFAULT_MCP_MAX_ENTRIES;
    const noteMaxLength = opts.noteMaxLength ?? DEFAULT_MCP_NOTE_MAX_LENGTH;
    // 当前真实可用的工具数（停用表扣减后）。**优先读 live 那个数** —— 旧调用方只给
    // enabledToolCount / toolCount 时逐级退回，行为与拆分之前一致（那个数在"从未连上过"的
    // server 上恰好也是 0，所以退回不会造成谎报，只会少报）。
    const liveEnabledOf = (r) => {
        if (Number.isFinite(Number(r.liveEnabledToolCount)))
            return Number(r.liveEnabledToolCount);
        return Number.isFinite(Number(r.enabledToolCount)) ? Number(r.enabledToolCount) : (Number(r.toolCount) || 0);
    };
    // 当前注册了**几个**工具（不扣停用）。用来把"什么都没注册"与"注册了但都被停用"分开：
    // 后者是用户的选择（该不列），前者才是"连不上"（该列并标注）。
    const liveOf = (r) => (Number.isFinite(Number(r.liveToolCount)) ? Number(r.liveToolCount) : liveEnabledOf(r));
    // 本会话真正能调到的工具数：在全局可用集合上叠加逐工具判定。行里没有工具名时退回
    // 全局计数（老调用方），那只可能与实际差在"会话把工具全关了"这一档上。
    const onHere = new Set(sessionTools.on);
    const offHereTools = new Set(sessionTools.off);
    const liveEnabledHereOf = (r) => {
        // 停用表 unknown：执行守卫会拒绝每一个 mcp__*，所以"这里能调到几个"的答案是 0，
        // 与逐工具的会话开关无关（allow 也压不过 unknown，见 tool-visibility 的 restrictAgent）。
        if (r.disabledState === 'unknown')
            return 0;
        const live = r.liveTools;
        if (!Array.isArray(live))
            return liveEnabledOf(r);
        const server = String(r.serverName ?? '');
        const enabledBase = Array.isArray(r.liveEnabledTools) ? r.liveEnabledTools : null;
        let n = 0;
        for (const tool of live) {
            const key = server + '/' + tool;
            if (offHereTools.has(key))
                continue;
            if (onHere.has(key)) {
                n += 1;
                continue;
            }
            if (enabledBase === null || enabledBase.indexOf(tool) >= 0)
                n += 1;
        }
        return n;
    };
    // 曾经连上过的证据。**起本段不再使用**（掉线档删除），保留只为旧调用方与界面
    // （`41-mcp.js` 的 knownOf 用它区分"启动失败"与"从未启动"，与这里的取舍无关）。
    const knownOf = (r) => Number(r.knownToolCount) || 0;
    // 两档，判据全部可验证（第三档 `offline` 删除）：
    //   ① `usable` —— 已启用，当前真注册了未被停用的工具（模型现在就能调）。
    //   ② `muted`  —— 已启用、也真的连着（注册过工具），但**工具全被停用**：场景档案收窄或
    //                 手动逐工具开关的结果。起列出来并标注（此前不列）：它是
    //                 "模型手上一条工具都没有，但 server 确实在跑"的**唯一**线索，而旧理由
    //                 （"留着只会谎报数量"）随着工具数一起消失了 —— 现在只给名字与状态。
    // 会话层停用的服务器：与全局 `disabled` 同一处置（整条不进段）。用 serverName 而不是 id ——
    // 停用表与工具全名 `mcp__<serverName>__` 都是按 serverName 走的，两边必须同一个键。
    const offHere = new Set(sessionDisabled.map((name) => String(name)));
    const visibleRows = offHere.size === 0 ? rows : rows.filter((r) => !offHere.has(String(r.serverName ?? '')));
    const usable = visibleRows.filter((r) => !r.disabled && liveEnabledHereOf(r) > 0);
    const muted = visibleRows.filter((r) => !r.disabled && liveOf(r) > 0 && liveEnabledHereOf(r) === 0);
    if (!usable.length && !muted.length)
        return '';
    // 按展示名排序：即使补丁文件里的行序变化，段文本也保持逐字节稳定（前缀缓存契约）。
    // 两档各自排序，可用的一律排在前面（它才是模型当下能用的东西）。
    const byName = (a, b) => {
        const x = String(a.serverName ?? '');
        const y = String(b.serverName ?? '');
        return x < y ? -1 : x > y ? 1 : 0;
    };
    const cap = Math.max(0, maxEntries);
    const shownUsable = [...usable].sort(byName).slice(0, cap);
    const shownMuted = [...muted].sort(byName).slice(0, cap);
    const lineOf = (row, status) => {
        const name = String(row.serverName ?? row.id);
        // 非"可用"的那一档必须把状态写出来：不写就等于谎报"可用"。
        //
        // 动作价值 —— 它不能凭"这台有 8 个工具"列举出工具名（真正能调的都在它自己的工具
        // schema 里，按 `mcp__<server>__` 前缀就能对上号），而每轮都要付 17 B/台。
        // 顺带消掉一处隐患：②档原来写「上次连上时 N 个工具」，那个数字是**历史事实**，措辞上
        // 必须和现状区分开；数字没了，这个歧义也就不存在了。
        const head = status === 'muted'
            ? '- **' + name + '** (no tools enabled here)'
            : '- **' + name + '**';
        const note = normalizeMcpNote(row.notes, noteMaxLength);
        return note ? head + ' — ' + MCP_NOTE_PREFIX + note : head;
    };
    const lines = [
        ...shownUsable.map((row) => lineOf(row, 'ok')),
        ...shownMuted.map((row) => lineOf(row, 'muted')),
    ];
    // 只有清单：标题（`# Current MCP servers`）由注入通道的框架承担
    // （见 context-inject.ts 的 DOMAIN_FRAME）—— 同一件事只有一个出处，
    // 框架已经写了标题，正文再写一遍就是每步多付一行 token。
    const out = [...lines];
    const hidden = (usable.length + muted.length)
        - (shownUsable.length + shownMuted.length);
    // 超上限时给出口，三档与技能 / 子智能体两个目录同款：清单工具在手 → 点名它；
    // 不在手但控制面工具在 → 指自举；两者都关 → 才指向用户。中间档带上清单工具的名字 ——
    // 模型手里没有它，光说"listing tool"它连要开哪条都不知道。数量照报，那是实话。
    if (hidden > 0) {
        out.push('', listToolVisible
            ? `(${hidden} more not listed — see them with \`mcp_manager_list\`.)`
            : controlVisible
                ? `(${hidden} more not listed — \`mcp_manager_list\` is disabled in this session; enable it with \`tool_manager_switch\` to see them.)`
                : `(${hidden} more not listed — \`mcp_manager_list\` is disabled in this session; ask the user to enable it.)`);
    }
    return out.join('\n');
}
/** 创建 SWR 的 MCP 状态目录。计算失败时保留上一次的值，不把段清空。 */
export function createMcpStateCatalog(deps, opts = {}) {
    const ttlMs = opts.ttlMs ?? 3000;
    const emptyTtlMs = opts.emptyTtlMs ?? 60_000;
    const now = opts.now ?? (() => Date.now());
    // 缓存的是**行数据**而不是渲染结果（与技能 / 子智能体两个目录同一手法）：清单只依赖磁盘，
    // 而尾句要不要点名查询工具取决于**这个 agent 手里有没有它**。渲染是纯字符串操作，代价可忽略。
    let data = null;
    let loadedAt = Number.NEGATIVE_INFINITY;
    let inflight = null;
    // 渲染缓存键 = (尾句前提, 本会话停用的服务器, 逐工具判定, 条数上限)。全都影响正文，
    // 少一个就会让 A 的段出现在 B 里，或让改完设置后的旧文本继续发（与技能 / 人设两个目录同一手法）。
    let rendered = null;
    /** 空清单按 `emptyTtlMs` 走，有行时仍按 `ttlMs`（判据见 `emptyTtlMs` 的注释）。 */
    const ttlFor = () => (data !== null && data.length === 0 ? emptyTtlMs : ttlMs);
    const recompute = async () => {
        try {
            const result = await deps.rows();
            if (result && result.ok !== false) {
                data = result.rows ?? [];
                rendered = null;
            }
        }
        catch { /* 保留上一次的值；首次失败则维持 null */ }
        loadedAt = now();
    };
    const revalidate = () => {
        if (inflight)
            return inflight;
        inflight = recompute().finally(() => { inflight = null; });
        return inflight;
    };
    /** 进程启动时刻：宽限期的下界（某个 agent 从未渲染出非空段时用它）。 */
    const bootAt = now();
    /**
     * 每个 agent 上一次渲染出**非空**段的时刻。段一旦变空，宽限期从它重新起算。
     *
     * 必须按 agent 分开：进程里同时有多个会话，另一个会话每步渲染非空会不断刷新同一个时间戳，
     * 本会话的「已清空」就会被**无限推迟**（不是延迟一个宽限期，是永远不发）。
     * 拿不到 agent（全局口径 / 测试）时退到进程级那一份。
     */
    const lastNonEmptyByAgent = new WeakMap();
    let lastNonEmptyGlobal = Number.NEGATIVE_INFINITY;
    const agentKeyOf = (agent) => ((typeof agent === 'object' && agent !== null) || typeof agent === 'function' ? agent : null);
    const markNonEmpty = (agent) => {
        const at = now();
        const key = agentKeyOf(agent);
        if (key === null)
            lastNonEmptyGlobal = at;
        else
            lastNonEmptyByAgent.set(key, at);
    };
    const graceMs = opts.graceMs ?? 60_000;
    const text = (agent) => {
        if (now() - loadedAt > ttlFor())
            void revalidate();
        if (data === null)
            return '';
        const visible = deps.listToolVisible ? deps.listToolVisible(agent) : true;
        const control = deps.controlVisible ? deps.controlVisible(agent) : true;
        // 本会话隐藏的服务器：**逐行**问谓词（行数组就是全集），算出名字清单再渲染 ——
        // 缓存键吃这份清单，所以"覆盖改了但隐藏集合没变"不会白重算。
        let sessionOff = [];
        if (deps.sessionServerHidden) {
            try {
                sessionOff = data
                    .filter((row) => deps.sessionServerHidden(agent, String(row.serverName ?? '')))
                    .map((row) => String(row.serverName ?? ''));
            }
            catch {
                sessionOff = [];
            }
        }
        // 逐工具判定：缓存键必须吃下这份名单，否则 A 的「可用」会出现在 B 里。
        const toolOn = [];
        const toolOff = [];
        if (deps.sessionToolVerdictFor) {
            try {
                const verdictOf = deps.sessionToolVerdictFor(agent);
                for (const row of data) {
                    const server = String(row.serverName ?? '');
                    const live = row.liveTools;
                    if (!server || !Array.isArray(live))
                        continue;
                    for (const tool of live) {
                        const verdict = verdictOf(server, tool);
                        if (verdict === 'allow')
                            toolOn.push(server + '/' + tool);
                        else if (verdict === 'deny')
                            toolOff.push(server + '/' + tool);
                    }
                }
            }
            catch {
                toolOn.length = 0;
                toolOff.length = 0;
            }
        }
        // 上限每次渲染现取（设置有 TTL 缓存，这里只是转发）；缺省回落厂值。
        const maxEntries = (typeof opts.maxEntries === 'function' ? opts.maxEntries() : opts.maxEntries) ?? DEFAULT_MCP_MAX_ENTRIES;
        // 缓存键必须带上两档可见性与条数上限：改了开关/设置而键没变的话，渲染缓存会一直发旧文本。
        const key = (visible ? '1' : '0') + (control ? '1' : '0') +
            '\u0000' + sessionOff.slice().sort().join('\u0001') +
            '\u0002' + toolOn.slice().sort().join('\u0001') +
            '\u0003' + toolOff.slice().sort().join('\u0001') +
            '\u0004' + maxEntries;
        if (rendered && rendered.key === key) {
            if (rendered.text !== '')
                markNonEmpty(agent);
            return rendered.text;
        }
        const out = renderMcpStateSection(data, { ...opts, maxEntries }, visible, sessionOff, { on: toolOn, off: toolOff }, control);
        rendered = { key, text: out };
        if (out !== '')
            markNonEmpty(agent);
        return out;
    };
    const pending = (agent) => {
        // 清单还没读到：这一轮什么都不知道，上一份仍然有效。
        if (data === null)
            return true;
        // 一台启用的服务器都没有 = 用户真的关光了，清空是对的（不该被宽限期挡住）。
        if (!data.some((row) => row.disabled !== true))
            return false;
        // 过了宽限期就如实清空：服务器真死了不能永远沉默。
        const key = agentKeyOf(agent);
        const lastNonEmpty = key === null ? lastNonEmptyGlobal : (lastNonEmptyByAgent.get(key) ?? Number.NEGATIVE_INFINITY);
        if (now() - Math.max(bootAt, lastNonEmpty) >= graceMs)
            return false;
        // 段非空 = 有东西可发，与「已清空」无关。
        return text(agent) === '';
    };
    return {
        text,
        pending,
        refresh: () => {
            loadedAt = Number.NEGATIVE_INFINITY;
            return revalidate();
        },
        warm: () => revalidate(),
    };
}
