// 运行时降级上报通道 —— 「插件自己发现自己降级了」的统一出口。
//
// 为什么需要它：有一批降级**没有抛错可挂**：它们发生在装配期或探测期（第三方包装接管了本插件的
// 运行时适配、注入域装配失败、启动期表达式或服务名解析出问题），失败当下的表现只是"某个功能
// 少了一半"或者"静默失效"。此前这些点只落 console / logger，用户在界面上看不到，要等事故之后
// 才倒查。这里给它们一个共用出口：`noteRuntime` 记一条，
// `compat-status` 把全部条目并进 findings —— 兼容页因此成为"降级总账"。
//
// 与 `probe.ts` 的 CAPABILITY_SPECS 分工：那张表是**写死的宿主能力清单**（每次探测重算），
// 这里是**运行时事件**（谁在什么时候发现了什么），两者在 compat-status 里合并展示。
//
// 键是 `id`：同一主题重复上报只覆盖不堆积（它表达的是"现在的状态"，不是日志）。
const notes = new Map();
/** 记一条（同 id 覆盖）。 */
export function noteRuntime(note) {
    notes.set(note.id, { ...note, at: Date.now() });
}
/** 该主题已恢复正常 → 收掉这一行。 */
export function clearRuntimeNote(id) {
    notes.delete(id);
}
/** 当前全部运行时降级（`compat-status` 取用）。 */
export function runtimeNotes() {
    return [...notes.values()];
}
