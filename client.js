window.__ModuleLoader__.load({
  id: 'dsh-connectors',
  factory: (require) => {
    const React = require('react');
    const { createElement: h, useEffect, useMemo, useRef, useState } = React;

    const STYLE_ID = 'dsh-connectors';
    const PLUGIN_VERSION = '0.1.0';

    /* 对齐 scripts/lib/surfcore-panel.mjs + .qbw-* 视觉语言，隔离在 .dcon-* 前缀下。 */
    const CSS = `
.dcon-panel{box-sizing:border-box;height:100%;display:flex;overflow:hidden}
.dcon-app{flex:1;min-width:0;width:100%;max-width:none;margin:0;display:flex;flex-direction:column;overflow:hidden;border:none;border-radius:0;background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#1f2329);font-size:13px;line-height:20px}
.dcon-panel *{box-sizing:border-box}
.dcon-head{flex:none;padding:16px 22px 13px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));background:linear-gradient(135deg,rgba(31,111,235,.10),rgba(255,122,162,.08))}
.dcon-head-row{display:flex;align-items:flex-end;justify-content:space-between;gap:10px 18px;flex-wrap:wrap}
.dcon-head-main{min-width:0}
.dcon-kicker{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.5));margin:0 0 4px}
.dcon-title{margin:0;font-size:19px;font-weight:600;line-height:28px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dcon-sub{margin:4px 0 0;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.55));font-size:12px}
.dcon-dots{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.dcon-dot{display:inline-flex;align-items:center;gap:5px;flex:none;font-size:11px;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.68));background:rgba(127,127,127,.10);padding:2px 8px;border-radius:999px;white-space:nowrap}
.dcon-dot i{width:7px;height:7px;border-radius:50%;background:#8a8f98;display:inline-block}
.dcon-dot.ok i{background:#2fbf71}
.dcon-dot.warn i{background:#ffb020}
.dcon-dot.bad i{background:#ff5c5c}
.dcon-dot.muted i{background:#c3c7cf}
.dcon-tabs{flex:none;display:flex;gap:2px;padding:6px 16px 0;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;background:rgba(127,127,127,.025)}
.dcon-tabs::-webkit-scrollbar{display:none}
.dcon-tab{border:none;background:transparent;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.65));font:inherit;font-size:12.5px;padding:8px 11px 9px;border-bottom:2px solid transparent;cursor:pointer;white-space:nowrap;border-radius:6px 6px 0 0;display:inline-flex;align-items:center;gap:6px}
.dcon-tab:hover{background:rgba(127,127,127,.08);color:var(--dsw-alias-label-primary,#1f2329)}
.dcon-tab.on{color:var(--dsw-alias-label-primary,#1f2329);border-bottom-color:var(--dsw-alias-brand-primary,#2f6fed);font-weight:600}
.dcon-tab:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#2f6fed);outline-offset:-2px}
.dcon-tab-count{font-size:11px;line-height:15px;padding:0 6px;border-radius:999px;background:rgba(127,127,127,.14);color:var(--dsw-alias-label-secondary,rgba(0,0,0,.65))}
.dcon-body{flex:1;min-height:0;overflow:auto;padding:16px 22px 24px;overscroll-behavior:contain;scrollbar-gutter:stable}
.dcon-inner{max-width:1080px;margin:0 auto;display:flex;flex-direction:column;gap:12px}
.dcon-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.dcon-card{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));border-radius:10px;padding:13px 14px;background:var(--dsw-alias-bg-layer-1,rgba(127,127,127,.03));display:flex;flex-direction:column;gap:8px;min-width:0}
.dcon-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.dcon-card-head h4{min-width:0}
.dcon-card h4{margin:0;font-size:13.5px;font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.dcon-card p{margin:0;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.58));font-size:12px;line-height:18px}
.dcon-kv{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));font-size:12px}
.dcon-kv:last-child{border-bottom:none}
.dcon-kv span:first-child{color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.55));flex:none}
.dcon-kv span:last-child{text-align:right;word-break:break-word;color:var(--dsw-alias-label-primary,#1f2329)}
/* 概览卡片：一条当前条目本身就带着底边，再接操作区会画成两条线；操作区钉到底部，同一行的按钮才对得齐。 */
.dcon-card .dcon-kv{border-bottom:none}
.dcon-card>.dcon-actions{margin-top:auto}
.dcon-group{margin:6px 0 4px;font-size:13px;font-weight:650;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dcon-group small{font-weight:400;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.55));font-size:11.5px}
.dcon-card-add{border-style:dashed;background:transparent;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.62));font:inherit;font-size:13px;cursor:pointer;align-items:center;justify-content:center;gap:6px;text-align:center}
.dcon-card-add:hover{border-color:var(--dsw-alias-brand-primary,#2f6fed);color:var(--dsw-alias-brand-primary,#2f6fed);background:rgba(47,111,237,.05)}
.dcon-card-add:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#2f6fed);outline-offset:2px}
.dcon-add-plus{font-size:20px;line-height:22px;font-weight:400}
.dcon-card-add small{color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.5));font-size:11.5px;line-height:17px;max-width:230px}
/* PENS：左套件右能力，两列都按「名称 + 说明 + 状态点」排，不做表格，窄容器里自动落成一列。 */
.dcon-pens-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:12px}
.dcon-pens-list{display:flex;flex-direction:column}
.dcon-pens-row{display:flex;align-items:flex-start;gap:10px;padding:9px 0;border-top:.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22))}
.dcon-pens-row:first-child{border-top:none;padding-top:2px}
.dcon-pens-main{flex:1;min-width:0}
.dcon-pens-name{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12.5px;font-weight:600;line-height:19px}
.dcon-pens-sub{font-size:11.5px;line-height:17px;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.58))}
.dcon-count{font-size:11.5px;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.55));white-space:nowrap}
.dcon-infobox{border:1px solid rgba(31,111,235,.28);background:rgba(31,111,235,.06);border-radius:10px;padding:10px 12px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary,#1f2329)}
.dcon-warnbox{border:1px solid rgba(255,176,32,.35);background:rgba(255,176,32,.08);border-radius:10px;padding:10px 12px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary,#1f2329)}
.dcon-search{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dcon-input,.dcon-select,.dcon-textarea{background:var(--dsw-alias-bg-base,transparent);border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.26));border-radius:6px;color:var(--dsw-alias-label-primary,#1f2329);font-size:12.5px;min-height:30px;padding:4px 9px;outline:none;font-family:inherit}
.dcon-search .dcon-input{flex:1;min-width:210px}
.dcon-input:focus-visible,.dcon-select:focus-visible,.dcon-textarea:focus-visible{border-color:var(--dsw-alias-brand-primary,#2f6fed)}
.dcon-textarea{width:100%;min-height:72px;resize:vertical;line-height:18px}
.dcon-chips{display:flex;flex-wrap:wrap;gap:6px}
.dcon-chip{cursor:pointer;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.26));border-radius:999px;padding:3px 10px;font:inherit;font-size:11.5px;line-height:18px;background:transparent;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.68))}
.dcon-chip:hover{border-color:var(--dsw-alias-brand-primary,#2f6fed);color:var(--dsw-alias-label-primary,#1f2329)}
.dcon-chip.on{border-color:var(--dsw-alias-brand-primary,#2f6fed);background:rgba(31,111,235,.12);color:var(--dsw-alias-label-primary,#1f2329);font-weight:600}
.dcon-list{display:flex;flex-direction:column;gap:8px}
.dcon-item{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));border-radius:10px;padding:11px 13px;background:var(--dsw-alias-bg-layer-1,rgba(127,127,127,.025));display:flex;flex-direction:column;gap:8px}
.dcon-item-top{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap}
.dcon-item-main{flex:1;min-width:240px;display:flex;flex-direction:column;gap:4px}
.dcon-item-title{font-size:13.5px;font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.dcon-item-desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.72))}
.dcon-meta{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:11.5px;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.55));align-items:center}
.dcon-code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;background:rgba(127,127,127,.10);border-radius:4px;padding:1px 5px}
.dcon-badge{display:inline-flex;align-items:center;font-size:11px;line-height:16px;padding:1px 7px;border-radius:999px;background:rgba(127,127,127,.14);color:var(--dsw-alias-label-secondary,rgba(0,0,0,.72));font-weight:500}
.dcon-badge.ok{background:rgba(47,191,113,.16);color:var(--dsw-alias-state-success-primary,#1d8a50)}
.dcon-badge.warn{background:rgba(255,176,32,.18);color:var(--dsw-alias-state-warn-label,#9a6300)}
.dcon-badge.bad{background:rgba(229,72,77,.14);color:var(--dsw-alias-state-error-primary,#d94a4a)}
.dcon-badge.info{background:rgba(31,111,235,.14);color:var(--dsw-alias-brand-text,#1f5bd6)}
.dcon-item-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dcon-switch{display:inline-flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;user-select:none}
.dcon-switch input{width:15px;height:15px;accent-color:var(--dsw-alias-brand-primary,#2f6fed);margin:0;cursor:pointer}
.dcon-btn{background:var(--dsw-alias-brand-primary,#2f6fed);color:var(--dsw-alias-label-primary-foreground,#fff);border:none;border-radius:6px;font:inherit;font-size:12px;min-height:28px;padding:0 11px;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:5px}
.dcon-btn:hover:not(:disabled){filter:brightness(.94)}
.dcon-btn:disabled{opacity:.5;cursor:default}
.dcon-btn2{background:transparent;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.28));color:var(--dsw-alias-label-primary,#1f2329)}
.dcon-btn2:hover:not(:disabled){background:rgba(127,127,127,.08)}
.dcon-btn3{background:transparent;border:1px dashed var(--dsw-alias-border-l2,rgba(127,127,127,.32));color:var(--dsw-alias-label-secondary,rgba(0,0,0,.7))}
.dcon-btn3:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary,#2f6fed);color:var(--dsw-alias-label-primary,#1f2329)}
.dcon-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding-top:8px;border-top:.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22))}
.dcon-scroll{max-height:220px;overflow:auto;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));border-radius:8px;padding:8px 10px;background:rgba(127,127,127,.04)}
.dcon-scroll pre{margin:0;white-space:pre-wrap;font-size:11.5px;line-height:17px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.75))}
.dcon-empty{padding:22px 14px;text-align:center;font-size:12px;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.55));border:1px dashed var(--dsw-alias-border-l2,rgba(127,127,127,.28));border-radius:10px}
.dcon-foot{flex:none;padding:10px 22px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.06));border-top:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.dcon-foot .spacer{flex:1}
.dcon-dirty{color:var(--dsw-alias-state-warn-label,#9a6300);font-size:12px}
.dcon-ok{color:var(--dsw-alias-state-success-primary,#1d8a50);font-size:12px}
.dcon-toast{font-size:12px;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.72))}
/* 操作回执浮在面板右下角：底部栏撤掉后，技能页的「已保存 / 已移入回收站」仍然看得见。 */
.dcon-app{position:relative}
.dcon-toast-f{position:absolute;right:16px;bottom:14px;z-index:8;max-width:min(420px,calc(100% - 32px));padding:7px 12px;border-radius:9px;font-size:12px;line-height:1.45;color:var(--dsw-alias-label-primary,rgba(0,0,0,.86));background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-base,#fff));border:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.14));box-shadow:0 8px 24px rgba(0,0,0,.14);pointer-events:none}
.dcon-modal-backdrop{position:fixed;inset:0;z-index:120;background:rgba(15,20,28,.46);display:flex;align-items:center;justify-content:center;padding:16px}
.dcon-modal{width:100%;max-width:520px;background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-base,#fff));color:var(--dsw-alias-label-primary,#1f2329);border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.26));border-radius:12px;padding:16px 18px;box-shadow:0 16px 40px rgba(0,0,0,.22);display:flex;flex-direction:column;gap:10px}
.dcon-modal h3{margin:0;font-size:15px;font-weight:650}
.dcon-field{display:flex;flex-direction:column;gap:4px;font-size:12px}
.dcon-field>span{color:var(--dsw-alias-label-secondary,rgba(0,0,0,.72));font-weight:500}
.dcon-field .dcon-input,.dcon-field .dcon-select{width:100%}
.dcon-path{word-break:break-all;white-space:normal;text-align:left}
.dcon-editor{min-height:240px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;line-height:17px}
.dcon-hint{font-size:11.5px;line-height:17px;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.55));margin:0}
.dcon-modal.wide{max-width:760px}
.dcon-mcp-head{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap}
.dcon-mcp-stats{display:flex;gap:16px;font-size:12px;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.72));flex-wrap:wrap}
.dcon-mcp-stats b{font-weight:650;color:var(--dsw-alias-label-primary,#1f2329)}
.dcon-mcp-actions{display:flex;gap:8px;flex-wrap:wrap}
.dcon-group{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));border-radius:10px;overflow:hidden;margin-bottom:10px}
.dcon-group-head{display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(127,127,127,.06);font-size:12px;font-weight:600;cursor:pointer;user-select:none}
.dcon-group-head .dcon-badge{margin-left:2px}
.dcon-mcp-row{display:flex;gap:10px;align-items:center;padding:10px 12px;border-top:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.16))}
/* MCP 列表行首的裸圆点：和页头的胶囊状态点同名会互相打穿（曾把胶囊压成 8px、文字溢出）。 */
.dcon-led{width:8px;height:8px;border-radius:999px;flex:0 0 auto;background:rgba(127,127,127,.5)}
.dcon-led.ok{background:var(--dsw-alias-state-success-primary,#1d8a50)}
.dcon-led.warn{background:var(--dsw-alias-state-warn-label,#d19a2a)}
.dcon-led.bad{background:var(--dsw-alias-state-error-primary,#d94a4a)}
.dcon-led.muted{background:rgba(127,127,127,.45)}
.dcon-mcp-main{flex:1;min-width:0}
.dcon-mcp-name{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;flex-wrap:wrap}
.dcon-mcp-meta{display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.55));margin-top:2px}
.dcon-mcp-tools{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.dcon-mcp-side{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.dcon-tool-row{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px dashed var(--dsw-alias-border-l2,rgba(127,127,127,.22))}
.dcon-tool-row:first-child{border-top:0}
.dcon-tool-main{flex:1;min-width:0}
.dcon-tool-name{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;font-weight:600}
.dcon-tool-desc{font-size:11.5px;line-height:17px;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.72));margin:2px 0 0}
.dcon-tool-params{margin:4px 0 0;padding-left:16px;font-size:11.5px;color:var(--dsw-alias-label-tertiary,rgba(0,0,0,.55))}
.dcon-textarea{width:100%;min-height:64px;padding:6px 8px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.3));border-radius:8px;background:var(--dsw-alias-bg-base,#fff);color:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;line-height:17px;resize:vertical}
/* MCP 页的行是「键：值」形态（路径/命令/密钥掩码），用等宽字；别让它漏到概览卡片上。 */
.dcon-mcp .dcon-kv{font-size:11.5px;line-height:17px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all}
.dcon-tag{font-size:11px;line-height:16px;padding:1px 6px;border-radius:4px;background:rgba(127,127,127,.14);color:var(--dsw-alias-label-secondary,rgba(0,0,0,.72))}
@media(max-width:760px){
  .dcon-head,.dcon-body,.dcon-foot{padding-left:14px;padding-right:14px}
  .dcon-tabs{padding-left:8px;padding-right:8px}
  .dcon-pens-split{grid-template-columns:minmax(0,1fr)}
}
`;

    const TEXT = {
      zh: {
        nav: '技能与连接器',
        kicker: 'DIVA · Skills & Connectors',
        title: '技能与连接器',
        sub: '在一个工作台里查看和管理内置能力、技能、MCP、MSP 与 PENS 接入。',
        previewBadge: '内置能力 / 技能 / MCP 已接真实状态',
        prototypeBanner: '「技能」读取宿主技能注册表：启停写回 SKILL.md 的 disable-model-invocation / user-invocable，由宿主 watcher 生效；「我的技能」（DSH_HOME/skills）可查看、编辑、新建、删除（删除移入回收站，可回滚）。「MCP」只列宿主里真正接上并注册了工具的服务器，没接时这一页显示空态。MSP、PENS 仍是页面预览。',
        resetBtn: '恢复默认示例',
        addBtn: '新建连接器（预览）',
        searchPlaceholder: '搜索名称、ID、协议或描述…',
        savedLabel: '纯前端预览态（默认示例）',
        dirtyLabel: '● 已有视图内改动（仅当前页面有效）',
        refreshBtn: '刷新',
        newSkillBtn: '新建技能',
        saveBtn: '保存',
        cancelBtn: '取消',
        deleteBtn: '删除（移入回收站）',
        deleteAgain: '再点一次确认删除',
        copyBtn: '复制为我的技能',
        editBtn: '查看 / 编辑',
        viewBtn: '查看',
        skillsLoading: '正在读取技能…',
        skillsEmpty: '当前工作区没有技能。',
        mineGroup: '我的技能（DSH_HOME/skills，可改）',
        otherGroup: '系统级技能（内置 / 项目 / 插件注册，只读）',
        systemSkillsShow: '显示系统级技能',
        systemSkillsHide: '隐藏系统级技能',
        systemSkillsNone: '没有系统级技能。',
        overviewNote: '内置能力的 Gmail / Google Calendar、技能与 MCP 读取并写回宿主真实状态；MSP、PENS 仍是页面预览。',
        surfaceModel: '模型可见',
        surfaceUser: '用户可调用',
        nameLabel: '技能名（kebab-case）',
        descLabel: '一句话描述',
        bodyLabel: '正文（Markdown，可选）',
        createTitle: '新建技能',
        readOnlyEdit: '这个技能不在我的技能目录里，内容只读；要改就先「复制为我的技能」。',
        registryIncomplete: '技能注册表本次读取不完整，列表可能缺项，点刷新重试。',
        pathLabel: '路径',
        sourceLabel: '来源',
      },
      en: {
        nav: 'Skills & Connectors',
        kicker: 'DIVA · Skills & Connectors',
        title: 'Skills & Connectors',
        sub: 'Inspect and organize built-in capabilities, skills, MCP, MSP, and PENS in one place.',
        previewBadge: 'Built-ins / skills / MCP live',
        prototypeBanner: 'Skills come from the host skill registry: toggles write disable-model-invocation / user-invocable into SKILL.md and the host watcher applies them. Skills under $DSH_HOME/skills can be viewed, edited, created, copied and deleted (moved to trash). MCP lists only servers that are actually connected and have registered tools; when none is mounted the tab stays and shows an empty state. MSP and PENS remain previews.',
        resetBtn: 'Reset Demo State',
        addBtn: 'Add Connector (Preview)',
        searchPlaceholder: 'Search name, id, transport, or description…',
        savedLabel: 'Client-only preview (default demo)',
        dirtyLabel: '● In-memory preview changes',
        refreshBtn: 'Refresh',
        newSkillBtn: 'New skill',
        saveBtn: 'Save',
        cancelBtn: 'Cancel',
        deleteBtn: 'Delete (move to trash)',
        deleteAgain: 'Click again to confirm',
        copyBtn: 'Copy to my skills',
        editBtn: 'View / Edit',
        viewBtn: 'View',
        skillsLoading: 'Loading skills…',
        skillsEmpty: 'No skills in this workspace.',
        mineGroup: 'My skills ($DSH_HOME/skills, editable)',
        otherGroup: 'System-level skills (bundled / project / plugin, read-only)',
        systemSkillsShow: 'Show system-level skills',
        systemSkillsHide: 'Hide system-level skills',
        systemSkillsNone: 'No system-level skills.',
        overviewNote: 'Gmail / Google Calendar, Skills and MCP read and write live host state; MSP and PENS remain previews.',
        surfaceModel: 'Model visible',
        surfaceUser: 'User invocable',
        nameLabel: 'Name (kebab-case)',
        descLabel: 'One-line description',
        bodyLabel: 'Body (Markdown, optional)',
        createTitle: 'New skill',
        readOnlyEdit: 'This skill lives outside my skills directory, so its content is read-only; copy it to my skills first.',
        registryIncomplete: 'The skill registry look-up was incomplete; refresh to retry.',
        pathLabel: 'Path',
        sourceLabel: 'Source',
      },
    };

    function language() {
      const tag = typeof document === 'undefined' ? 'zh' : document.documentElement?.lang;
      return typeof tag === 'string' && tag.toLowerCase().startsWith('en') ? 'en' : 'zh';
    }

    function t(key) {
      const table = TEXT[language()] ?? TEXT.zh;
      return table[key] ?? TEXT.zh[key] ?? key;
    }

    const CATEGORIES = [
      {
        id: 'builtin',
        label: '内置能力',
        dotLabel: '内置',
        badge: 'Built-in',
        summary: '连接 Gmail 和 Google Calendar，分别管理邮件同步与日历忙闲。',
        boundary: '由宿主与插件契约声明，权限与会话作用域受 Superagent Policy 与闸门插件约束。',
        endpointLabel: '所属插件 / 模块',
      },
      {
        id: 'skills',
        label: '技能',
        dotLabel: '技能',
        badge: 'Skill',
        summary: '真实读取宿主技能注册表：工作区 .dsh/skills、.agents/skills、DSH_HOME/skills 与插件注册的技能；启停写回 SKILL.md。',
        boundary: '清单所有权归宿主技能注册表。面板只写 DSH_HOME/skills 下的文件（删除进回收站），插件与外部目录技能只读，可复制成自己的副本。',
        endpointLabel: '来源路径',
      },
      {
        id: 'mcp',
        label: 'MCP',
        dotLabel: 'MCP',
        badge: 'MCP',
        summary: 'MCP 服务器：清单读自 profile 与全局两张 cordis.patch.yml，保存、启停、逐工具开关都直接写那份补丁与它旁边的侧车，不需要手改 YAML。',
        boundary: '写的是补丁文件（新增条目、启停覆盖块、逐工具停用表），改完要求宿主重启才装载；没有接服务器时这一页给空态，入口始终保留。',
        endpointLabel: '已注册工具',
      },
      {
        id: 'msp',
        label: 'MSP',
        dotLabel: 'MSP',
        badge: 'MSP',
        summary: 'MSP 服务协议连接器，用于挂载模型/外部服务提供方与结构化通道适配器。',
        boundary: '二期将对接宿主服务注册表与凭据引用（refs），本页面先保留结构化接入视图。',
        endpointLabel: '服务地址 / 通道',
      },
      {
        id: 'pens',
        label: 'PENS',
        dotLabel: 'PENS',
        badge: 'PENS',
        summary: 'PENS 有独立客户端，脱离客户端也能用。这一页按套件（bundle）与能力（ability）两块组织，顶部显示 PENS-CENTER 的连接状态。',
        boundary: '状态归应用、进度归 Agent、暴露权归宿主；本轮只做占位：CENTER 与客户端都未接入，这一页不写任何东西。',
        endpointLabel: '应用句柄 / 总线',
      },
    ];

    const TABS = [
      ['overview', '概览'],
      ...CATEGORIES.map((c) => [c.id, c.label]),
    ];

    const STATUS_TEXT = {
      ready: { text: '就绪', cls: 'ok' },
      standby: { text: '待接入', cls: 'warn' },
      stopped: { text: '已停用', cls: '' },
      error: { text: '异常', cls: 'bad' },
    };

    const INITIAL_ITEMS = [
      // MSP
      {
        id: 'msp-world-gateway',
        category: 'msp',
        name: 'World Gateway MSP 适配器',
        source: 'MSP Provider',
        transport: 'msp-http',
        endpoint: 'plugin://dsh-capability-hub/msp',
        scope: 'TTS / ASR / Embedding / Realtime',
        status: 'standby',
        enabled: true,
        capabilities: ['tts', 'asr', 'embedding', 'realtime'],
        description: '将百炼 / MOSS 等多模态服务通过标准化 MSP 连接器槽位暴露给上游能力消费者。',
      },
      {
        id: 'msp-external-bridge',
        category: 'msp',
        name: 'SurfCore 外部消息桥（QQ / B站）',
        source: 'MSP Channel',
        transport: 'msp-bridge',
        endpoint: 'plugin://surfcore/channels',
        scope: '外部消息收发与生物钟',
        status: 'ready',
        enabled: true,
        capabilities: ['qq-bridge', 'bili-watch', 'identity-align'],
        description: '外部平台消息通道与身份对齐适配器展示（真实启停仍由 SurfCore 面板托管）。',
      },
      // PENS
    ];

    /* PENS 占位数据：CENTER 与客户端都还没接，页面按「套件 / 能力」两块展示，能力列表同时喂给概览计数。 */
    const PENS_BUNDLES = [
      { id: 'bundle-writing', name: '写作套件', summary: '长文结构、改稿与润色', abilities: ['rewrite-paragraph', 'outline'] },
      { id: 'bundle-research', name: '研究套件', summary: '检索、摘录与引用整理', abilities: ['web-clip'] },
      { id: 'bundle-stage', name: '舞台套件', summary: '数字人动作与语音播报', abilities: ['stage-motion', 'stage-speak'] },
    ];

    const PENS_ABILITIES = [
      { id: 'rewrite-paragraph', name: '改写段落', bundle: 'bundle-writing', actionClass: 'observe', access: '只读' },
      { id: 'outline', name: '提纲生成', bundle: 'bundle-writing', actionClass: 'observe', access: '只读' },
      { id: 'web-clip', name: '网页摘录', bundle: 'bundle-research', actionClass: 'act', access: '需授权' },
      { id: 'stage-motion', name: '舞台动作', bundle: 'bundle-stage', actionClass: 'act', access: '需授权' },
      { id: 'stage-speak', name: '语音播报', bundle: 'bundle-stage', actionClass: 'act', access: '需授权' },
    ];

    const pensBundleName = (id) => PENS_BUNDLES.find((bundle) => bundle.id === id)?.name ?? '未归属';

    const PENS_ITEMS = PENS_ABILITIES.map((ability) => ({
      id: 'pens-' + ability.id,
      category: 'pens',
      name: ability.name,
      source: 'PENS-CENTER',
      transport: 'pens-bus',
      endpoint: `pens://abilities/${ability.id}`,
      scope: `action_class: ${ability.actionClass} · ${ability.access}`,
      status: 'standby',
      enabled: false,
      capabilities: [],
      description: `${pensBundleName(ability.bundle)} 提供；CENTER 未接入，当前只是占位条目。`,
    }));

    function cloneItems(items) {
      return items.map((item) => ({ ...item, capabilities: [...item.capabilities] }));
    }

    function StatusDot({ tone, children }) {
      const cls = tone === 'ok' ? 'ok' : tone === 'warn' ? 'warn' : tone === 'bad' ? 'bad' : '';
      return h('span', { className: `dcon-dot ${cls}`.trim() }, h('i'), children);
    }

    function OverviewView({ items, mcpStats, onGoTab, onOpenAdd }) {
      // 每个格子的「启用/总数」口径一致：技能只算我自己的（系统级只读，默认列表里也不显示），
      // MCP 用宿主清单里的真实条目与已装载数。
      const cards = CATEGORIES.map((cat) => {
        if (cat.id === 'mcp') {
          return {
            cat,
            names: (mcpStats?.names ?? []).filter(Boolean),
            active: mcpStats?.enabled ?? 0,
            total: mcpStats?.total ?? 0,
          };
        }
        const list = items.filter((x) => x.category === cat.id && (cat.id !== 'skills' || x.editable));
        return {
          cat,
          names: list.map((x) => x.name.split('（')[0]),
          active: list.filter((x) => x.enabled).length,
          total: list.length,
        };
      });
      const grandTotal = cards.reduce((sum, card) => sum + card.total, 0);
      const grandActive = cards.reduce((sum, card) => sum + card.active, 0);

      return h('div', { className: 'dcon-inner' },
        h('div', { className: 'dcon-infobox' }, t('overviewNote')),
        h('div', { className: 'dcon-group' },
          '能力与连接器总览',
          h('small', null, `共 ${grandTotal} 项 · 已启用 ${grandActive} 项`)),
        h('div', { className: 'dcon-grid' },
          cards.map(({ cat, names, active, total }) => {
            const more = names.length > 2 ? ` +${names.length - 2}` : '';
            return h('div', { className: 'dcon-card', key: cat.id },
              h('div', { className: 'dcon-card-head' },
                h('h4', null, cat.label, h('span', { className: 'dcon-badge info' }, cat.badge)),
                h(StatusDot, { tone: total === 0 ? 'muted' : active > 0 ? 'ok' : 'warn' }, `${active}/${total} 启用`)),
              h('p', null, cat.summary),
              h('div', { className: 'dcon-kv' },
                h('span', null, '当前条目'),
                h('span', null, names.slice(0, 2).join(' · ') + more || '暂无')),
              h('div', { className: 'dcon-actions' },
                h('button', {
                  type: 'button',
                  className: 'dcon-btn dcon-btn2',
                  onClick: () => onGoTab(cat.id),
                }, `进入${cat.label}`)));
          }),
        // 五张卡片在两列里会剩一个空位，把「新建」放成第六格，既不重复入口也不留豁口。
        h('button', { type: 'button', className: 'dcon-card dcon-card-add', onClick: onOpenAdd },
          h('span', { className: 'dcon-add-plus' }, '+'),
          h('span', null, t('addBtn')),
          h('small', null, 'MSP / PENS 先出预览条目；技能与 MCP 走真实宿主'))));
    }

    /* PENS 页：顶部是 CENTER 连接状态，下面分「套件 / 能力」两块。本轮只有占位数据，没有真实接入。 */
    function PensView() {
      const centerOff = { tone: 'muted', text: '未连接' };
      return h('div', { className: 'dcon-inner' },
        h('div', { className: 'dcon-infobox' },
          'PENS 有独立客户端，脱离客户端也能用；这一页是占位：PENS-CENTER 还没接入，下面的套件与能力是示例数据，按钮不会写任何东西。'),
        h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' },
            h('h4', null, 'PENS-CENTER', h('span', { className: 'dcon-badge info' }, '中心服务')),
            h(StatusDot, { tone: centerOff.tone }, centerOff.text)),
          h('p', null, '中心服务负责分发套件与能力、汇总连接状态；连上之前，页面只显示本地占位数据。'),
          h('div', { className: 'dcon-kv' }, h('span', null, '客户端'), h('span', null, '未检测到（非必需）')),
          h('div', { className: 'dcon-kv' }, h('span', null, '运行方式'), h('span', null, '本地客户端 / 脱离客户端独立运行')),
          h('div', { className: 'dcon-kv' }, h('span', null, '最近心跳'), h('span', null, '—')),
          h('div', { className: 'dcon-actions' },
            h('button', {
              type: 'button',
              className: 'dcon-btn dcon-btn2',
              disabled: true,
              title: '占位：还没有 PENS-CENTER 的接入实现',
            }, '检测连接（占位）'))),
        h('div', { className: 'dcon-pens-split' },
          h('div', { className: 'dcon-card' },
            h('div', { className: 'dcon-card-head' },
              h('h4', null, '套件', h('span', { className: 'dcon-badge info' }, 'bundle')),
              h('span', { className: 'dcon-count' }, `${PENS_BUNDLES.length} 个`)),
            h('p', null, '套件把一组能力打包分发；连接后由 CENTER 决定装哪些。'),
            h('div', { className: 'dcon-pens-list' },
              PENS_BUNDLES.map((bundle) => h('div', { className: 'dcon-pens-row', key: bundle.id },
                h('div', { className: 'dcon-pens-main' },
                  h('div', { className: 'dcon-pens-name' },
                    bundle.name,
                    h('span', { className: 'dcon-tag' }, `${bundle.abilities.length} 项能力`)),
                  h('div', { className: 'dcon-pens-sub' }, bundle.summary)),
                h(StatusDot, { tone: 'warn' }, '未加载'))))),
          h('div', { className: 'dcon-card' },
            h('div', { className: 'dcon-card-head' },
              h('h4', null, '能力', h('span', { className: 'dcon-badge info' }, 'ability')),
              h('span', { className: 'dcon-count' }, `${PENS_ABILITIES.length} 项`)),
            h('p', null, '连接到的能力清单：每项写明来自哪个套件、动作类别与需要的授权。'),
            h('div', { className: 'dcon-pens-list' },
              PENS_ABILITIES.map((ability) => h('div', { className: 'dcon-pens-row', key: ability.id },
                h('div', { className: 'dcon-pens-main' },
                  h('div', { className: 'dcon-pens-name' },
                    ability.name,
                    h('span', { className: 'dcon-tag' }, pensBundleName(ability.bundle))),
                  h('div', { className: 'dcon-pens-sub' }, `action_class: ${ability.actionClass} · ${ability.access}`)),
                h(StatusDot, { tone: 'muted' }, '待接入')))))))
    }

    function CategoryView({ category, items, query, onQueryChange, filter, onFilterChange, onToggle, onInspect, inspectedId, onPing, onOpenAdd }) {
      const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return items.filter((item) => {
          if (item.category !== category.id) return false;
          if (filter === 'enabled' && !item.enabled) return false;
          if (filter === 'disabled' && item.enabled) return false;
          if (!q) return true;
          const haystack = [
            item.name,
            item.id,
            item.source,
            item.transport,
            item.endpoint,
            item.description,
            ...item.capabilities,
          ].join(' ').toLowerCase();
          return haystack.includes(q);
        });
      }, [items, category.id, query, filter]);

      const categoryItems = items.filter((x) => x.category === category.id);
      const enabledCount = categoryItems.filter((x) => x.enabled).length;

      return h('div', { className: 'dcon-inner' },
        h('div', { className: 'dcon-infobox' },
          h('strong', null, `${category.label}：`),
          category.summary,
          ' ',
          category.boundary),
        h('div', { className: 'dcon-search' },
          h('input', {
            className: 'dcon-input',
            type: 'text',
            placeholder: t('searchPlaceholder'),
            value: query,
            onChange: (e) => onQueryChange(e.target.value),
          }),
          h('div', { className: 'dcon-chips', role: 'group', 'aria-label': '状态筛选' },
            [['all', `全部 (${categoryItems.length})`], ['enabled', `已启用 (${enabledCount})`], ['disabled', `未启用 (${categoryItems.length - enabledCount})`]].map(([id, label]) =>
              h('button', {
                key: id,
                type: 'button',
                className: filter === id ? 'dcon-chip on' : 'dcon-chip',
                onClick: () => onFilterChange(id),
              }, label))),
          h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: () => onOpenAdd(category.id) }, '+ 新建预览')),
        filtered.length === 0
          ? h('div', { className: 'dcon-empty' }, '当前筛选条件下没有匹配条目；可以清空关键词或点击右上角「新建预览」。')
          : h('div', { className: 'dcon-list' },
            filtered.map((item) => {
              const st = STATUS_TEXT[item.status] ?? STATUS_TEXT.standby;
              const expanded = inspectedId === item.id;
              return h('div', { className: 'dcon-item', key: item.id },
                h('div', { className: 'dcon-item-top' },
                  h('div', { className: 'dcon-item-main' },
                    h('div', { className: 'dcon-item-title' },
                      item.name,
                      h('span', { className: `dcon-badge ${item.enabled ? 'ok' : ''}`.trim() }, item.enabled ? '已启用' : '未启用'),
                      h('span', { className: `dcon-badge ${st.cls}`.trim() }, st.text),
                      item.isPreviewNew ? h('span', { className: 'dcon-badge info' }, '预览新增') : null),
                    h('div', { className: 'dcon-item-desc' }, item.description),
                    h('div', { className: 'dcon-meta' },
                      h('span', null, 'ID: ', h('code', { className: 'dcon-code' }, item.id)),
                      h('span', null, `传输: ${item.transport}`),
                      h('span', null, `${category.endpointLabel}: `, h('code', { className: 'dcon-code' }, item.endpoint)),
                      h('span', null, `作用域: ${item.scope}`)),
                    item.capabilities.length > 0
                      ? h('div', { className: 'dcon-meta' },
                        item.capabilities.map((cap) => h('code', { className: 'dcon-code', key: cap }, cap)))
                      : null),
                  h('div', { className: 'dcon-item-actions' },
                    h('label', { className: 'dcon-switch' },
                      h('input', {
                        type: 'checkbox',
                        checked: Boolean(item.enabled),
                        onChange: () => onToggle(item.id),
                      }),
                      item.enabled ? '启用' : '停用'),
                    h('button', {
                      type: 'button',
                      className: 'dcon-btn dcon-btn2',
                      onClick: () => onPing(item),
                    }, '检查连通'),
                    h('button', {
                      type: 'button',
                      className: 'dcon-btn dcon-btn2',
                      onClick: () => onInspect(expanded ? null : item.id),
                    }, expanded ? '收起配置' : '查看规格'))),
                expanded
                  ? h('div', { className: 'dcon-scroll' },
                    h('pre', null, JSON.stringify({
                      id: item.id,
                      category: item.category,
                      source: item.source,
                      transport: item.transport,
                      endpoint: item.endpoint,
                      scope: item.scope,
                      enabled: item.enabled,
                      status: item.status,
                      capabilities: item.capabilities,
                      note: '纯页面预览快照，二期接入宿主后将显示真实运行态与配置文件路径。',
                    }, null, 2)))
                  : null);
            })));
    }

    function AddPreviewModal({ defaultCategory, onClose, onCreate }) {
      const [category, setCategory] = useState(defaultCategory || 'mcp');
      const [name, setName] = useState('');
      const [transport, setTransport] = useState('stdio');
      const [endpoint, setEndpoint] = useState('');
      const [description, setDescription] = useState('');
      const [err, setErr] = useState('');

      const submit = (e) => {
        e.preventDefault();
        if (!name.trim()) {
          setErr('请填写连接器或能力名称。');
          return;
        }
        onCreate({
          id: `preview-${category}-${Date.now()}`,
          category,
          name: name.trim(),
          source: '纯页面预览',
          transport: transport.trim() || 'custom',
          endpoint: endpoint.trim() || 'pending://not-configured',
          scope: '会话内预览',
          status: 'standby',
          enabled: true,
          capabilities: ['preview'],
          description: description.trim() || '当前为纯页面原型中新增的演示条目，刷新后恢复默认示例。',
          isPreviewNew: true,
        });
      };

      return h('div', {
        className: 'dcon-modal-backdrop',
        onClick: (e) => { if (e.target === e.currentTarget) onClose(); },
      },
      h('form', { className: 'dcon-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('addBtn'), onSubmit: submit },
        h('h3', null, t('addBtn')),
        h('div', { className: 'dcon-warnbox' }, '仅用于预览列表交互，不会写入真实配置文件。'),
        h('label', { className: 'dcon-field' },
          h('span', null, '所属分类'),
          h('select', { className: 'dcon-select', value: category, onChange: (e) => setCategory(e.target.value) },
            CATEGORIES.filter((c) => c.id !== 'builtin').map((c) => h('option', { key: c.id, value: c.id }, `${c.label} (${c.badge})`)))),
        h('label', { className: 'dcon-field' },
          h('span', null, '名称'),
          h('input', { className: 'dcon-input', value: name, onChange: (e) => setName(e.target.value), placeholder: '例如：Notion MCP / 本机 PENS 窗口' })),
        h('label', { className: 'dcon-field' },
          h('span', null, '传输方式 / 类型'),
          h('input', { className: 'dcon-input', value: transport, onChange: (e) => setTransport(e.target.value), placeholder: 'stdio / streamable-http / msp-http / pens-bus' })),
        h('label', { className: 'dcon-field' },
          h('span', null, '命令 / 地址 / 路径'),
          h('input', { className: 'dcon-input', value: endpoint, onChange: (e) => setEndpoint(e.target.value), placeholder: '例如：http://127.0.0.1:8080/mcp' })),
        h('label', { className: 'dcon-field' },
          h('span', null, '说明'),
          h('textarea', { className: 'dcon-textarea', value: description, onChange: (e) => setDescription(e.target.value), placeholder: '简述用途或权限边界' })),
        err ? h('div', { className: 'dcon-badge bad' }, err) : null,
        h('div', { className: 'dcon-actions' },
          h('button', { type: 'submit', className: 'dcon-btn' }, '添加到预览列表'),
          h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: onClose }, '取消'))));
    }

    function GoogleSettings({ data, action, running, error }) {
      const button = (label, path, disabled = false) => h('button', {
        type: 'button', className: 'dcon-btn dcon-btn2', disabled: disabled || running,
        onClick: () => action(path),
      }, label);
      const format = (value, zone) => new Intl.DateTimeFormat(undefined, {
        timeZone: zone, dateStyle: 'short', timeStyle: 'short',
      }).format(value);
      const cards = [['gmail', 'Gmail'], ['calendar', 'Google Calendar']];
      return h('div', { className: 'dcon-inner' },
        error || data?.authError ? h('p', { role: 'alert' }, error || data.authError) : null,
        data === null ? button('重试读取配置', 'status') : null,
        h('div', { className: 'dcon-card' },
          h('h4', null, 'Google 账号'),
          h('p', null, data ? data.account ?? '尚未连接' : '正在读取连接状态'),
          data?.pending ? h('p', { role: 'status' }, '请在系统浏览器中完成授权') : null,
          data && !data.configured ? h('p', null, '当前安装缺少 Google OAuth 桌面客户端配置') : null,
          h('div', { className: 'dcon-actions' },
            data?.pending
              ? button('取消授权', 'cancel')
              : button(data?.account ? '重新授权 Google' : '连接并授权 Google', 'connect', !data?.configured),
            data?.account ? button('断开 Google 账号（同时断开邮件和日历）', 'disconnect') : null)),
        h('div', { className: 'dcon-grid' }, cards.map(([id, title]) => {
          const item = data?.[id];
          const enabled = Boolean(item?.granted && item.enabled);
          const availability = item?.availability;
          return h('section', { key: id, className: 'dcon-card' },
            h('h4', null, title),
            h('p', null, id === 'gmail' ? '只读查收邮件；筛选与轮询在 Superagent 来源，偏好可在「个人助手 → 邮件筛选」里写' : '只读查询主日历忙闲'),
            item ? h('p', null, item.granted ? (item.enabled ? '已启用' : '已暂停') : '未授权') : null,
            item?.error ? h('p', { role: 'alert' }, item.error) : null,
            item?.lastSuccess != null ? h('p', null, '上次成功 ' + format(item.lastSuccess, availability?.zone)) : null,
            item?.added != null ? h('p', null, '上次同步新增 ' + item.added + ' 封') : null,
            availability ? h('div', null,
              h('p', null, '查询日期 ' + format(availability.start, availability.zone) + '（' + availability.zone + '）'),
              availability.busy.length === 0
                ? h('p', null, '这一天没有忙碌时段')
                : h('ul', null, availability.busy.map((block, index) =>
                  h('li', { key: index }, format(block.start, availability.zone) + ' – ' + format(block.end, availability.zone))))) : null,
            h('div', { className: 'dcon-actions' },
              item?.granted ? button(item.enabled ? '暂停' : '启用', id + '/enabled?value=' + !item.enabled) : null,
              button(id === 'gmail' ? '立即同步' : '检查今日忙闲',
                id === 'gmail' ? 'gmail/sync' : 'calendar/check', !enabled || item?.running)));
        })));
    }

    const SOURCE_LABELS = {
      'project-dsh': '项目 .dsh/skills',
      'project-agents': '项目 .agents/skills',
      'user-dsh': '我的技能（DSH_HOME/skills）',
      'user-agents': '用户 .agents/skills',
      custom: '自定义目录',
      bundled: '内置技能',
      runtime: '插件注册',
    };

    function sourceLabel(item) {
      return SOURCE_LABELS[item.source] ?? item.source ?? '未知来源';
    }

    function kindLabel(kind) {
      return kind === 'bundle' ? '目录技能' : kind === 'file' ? '单文件技能' : '运行时注册';
    }

    /** 一条技能：真实状态 + 启停开关 + 内容编辑。 */
    function SkillRow({ item, busy, editing, armed, onToggle, onOpen, onChange, onSave, onCancel, onDelete, onCopy }) {
      const open = Boolean(editing) && editing.name === item.name;
      const badges = h('div', { className: 'dcon-item-title' },
        item.name,
        h('span', { className: 'dcon-badge ' + (item.modelInvocable ? 'ok' : 'warn') },
          t('surfaceModel') + (item.modelInvocable ? ' 开' : ' 关')),
        h('span', { className: 'dcon-badge ' + (item.userInvocable ? 'ok' : '') },
          t('surfaceUser') + (item.userInvocable ? ' 开' : ' 关')),
        h('span', { className: 'dcon-badge info' }, kindLabel(item.kind)),
        h('span', { className: 'dcon-badge' }, sourceLabel(item)));
      const main = h('div', { className: 'dcon-item-main' },
        badges,
        h('div', { className: 'dcon-item-desc' }, item.description || '（无描述）'),
        h('div', { className: 'dcon-meta' },
          h('span', null, t('pathLabel') + '：', h('code', { className: 'dcon-code dcon-path' }, item.path ?? '—')),
          item.size ? h('span', null, item.size + ' B') : null,
          item.editable ? null : h('span', null, item.reason ?? '')));
      const actions = h('div', { className: 'dcon-item-actions' },
        h('label', { className: 'dcon-switch', title: item.reason ?? '' },
          h('input', {
            type: 'checkbox', checked: item.modelInvocable, disabled: !item.editable || Boolean(busy),
            onChange: () => onToggle(item, 'model'),
          }),
          t('surfaceModel')),
        h('label', { className: 'dcon-switch', title: item.reason ?? '' },
          h('input', {
            type: 'checkbox', checked: item.userInvocable, disabled: !item.editable || Boolean(busy),
            onChange: () => onToggle(item, 'user'),
          }),
          t('surfaceUser')),
        h('button', { type: 'button', className: 'dcon-btn dcon-btn2', disabled: Boolean(busy), onClick: () => onOpen(item) },
          item.editable ? t('editBtn') : t('viewBtn')),
        item.editable
          ? h('button', {
            type: 'button', className: 'dcon-btn dcon-btn2', disabled: Boolean(busy),
            onClick: () => onDelete(item, armed),
          }, armed === item.name ? t('deleteAgain') : t('deleteBtn'))
          : h('button', { type: 'button', className: 'dcon-btn dcon-btn2', disabled: Boolean(busy), onClick: () => onCopy(item) },
            t('copyBtn')));
      const editor = open
        ? h('div', { className: 'dcon-field' },
          h('span', null, item.path ?? item.name),
          h('textarea', {
            className: 'dcon-textarea dcon-editor', value: editing.content, spellCheck: false,
            onChange: (event) => onChange(event.target.value),
          }),
          item.editable ? null : h('p', { className: 'dcon-hint' }, t('readOnlyEdit')),
          h('div', { className: 'dcon-actions' },
            item.editable
              ? h('button', { type: 'button', className: 'dcon-btn', disabled: Boolean(busy), onClick: onSave }, t('saveBtn'))
              : null,
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: onCancel }, t('cancelBtn'))))
        : null;
      return h('div', { className: 'dcon-item' },
        h('div', { className: 'dcon-item-top' }, main, actions),
        editor);
    }

    /** 技能页：真实清单 + 分组 + 搜索 + 启停/编辑/删除/复制。 */
    function SkillsView({
      state, error, busy, query, onQueryChange, filter, onFilterChange,
      onRefresh, onToggle, onOpen, onDelete, onCopy, onCreate,
      editing, onEditChange, onSave, onCancelEdit,
    }) {
      const [armed, setArmed] = useState(null);
      const [showSystem, setShowSystem] = useState(false);
      if (state === null) {
        return h('div', { className: 'dcon-inner' },
          error ? h('p', { className: 'dcon-warnbox', role: 'alert' }, error) : h('div', { className: 'dcon-empty' }, t('skillsLoading')));
      }
      const keyword = query.trim().toLowerCase();
      const matches = state.skills.filter((item) => {
        if (filter === 'enabled' && !item.modelInvocable) return false;
        if (filter === 'disabled' && item.modelInvocable) return false;
        if (keyword === '') return true;
        return [item.name, item.description, item.source, item.path, item.provider]
          .some((value) => String(value ?? '').toLowerCase().includes(keyword));
      });
      const group = (label, list) => list.length === 0 ? null : h('div', null,
        h('div', { className: 'dcon-group' }, label, h('small', null, `${list.length} 项`)),
        h('div', { className: 'dcon-list' }, list.map((item) => h(SkillRow, {
          key: item.name,
          item,
          busy,
          editing,
          armed,
          onToggle,
          onOpen,
          onChange: onEditChange,
          onSave,
          onCancel: onCancelEdit,
          onDelete: (target, current) => {
            if (current === target.name) {
              setArmed(null);
              onDelete(target);
            } else {
              setArmed(target.name);
            }
          },
          onCopy,
        }))));
      const mine = matches.filter((item) => item.editable);
      const others = matches.filter((item) => !item.editable);
      const visible = showSystem ? matches : mine;
      return h('div', { className: 'dcon-inner' },
        error ? h('p', { className: 'dcon-warnbox', role: 'alert' }, error) : null,
        h('div', { className: 'dcon-infobox' },
          `共 ${state.skills.length} 项技能；可改 ${state.skills.filter((item) => item.editable).length} 项。清单来自宿主技能注册表（${state.registry ? '已连接' : '未连接，只显示磁盘扫描'}）。`,
          state.root ? h('div', null, t('pathLabel') + '：', h('code', { className: 'dcon-code dcon-path' }, state.root)) : null,
          state.complete === false ? h('div', null, t('registryIncomplete')) : null),
        h('div', { className: 'dcon-search' },
          h('input', {
            className: 'dcon-input', type: 'search', value: query, placeholder: t('searchPlaceholder'),
            onChange: (event) => onQueryChange(event.target.value),
          }),
          h('div', { className: 'dcon-chips' },
            [['all', '全部'], ['enabled', '模型可见'], ['disabled', '已静音']].map(([id, label]) =>
              h('button', {
                key: id, type: 'button', className: filter === id ? 'dcon-chip on' : 'dcon-chip',
                onClick: () => onFilterChange(id),
              }, label))),
          h('button', {
            type: 'button',
            className: showSystem ? 'dcon-btn' : 'dcon-btn dcon-btn2',
            'aria-pressed': showSystem,
            onClick: () => setShowSystem(!showSystem),
          }, `${showSystem ? t('systemSkillsHide') : t('systemSkillsShow')}（${state.skills.filter((item) => !item.editable).length}）`),
          h('button', { type: 'button', className: 'dcon-btn dcon-btn2', disabled: Boolean(busy), onClick: onRefresh }, t('refreshBtn')),
          h('button', { type: 'button', className: 'dcon-btn', onClick: onCreate }, `+ ${t('newSkillBtn')}`)),
        group(t('mineGroup'), mine),
        showSystem ? group(t('otherGroup'), others) : null,
        visible.length === 0
          ? h('div', { className: 'dcon-empty' }, matches.length === 0 ? t('skillsEmpty') : t('systemSkillsNone'))
          : null);
    }

    /** 新建技能：只写 DSH_HOME/skills。 */
    function CreateSkillModal({ busy, onClose, onCreate }) {
      const [name, setName] = useState('');
      const [description, setDescription] = useState('');
      const [body, setBody] = useState('');
      return h('div', { className: 'dcon-modal-backdrop', onClick: onClose },
        h('div', {
          className: 'dcon-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('createTitle'),
          onClick: (event) => event.stopPropagation(),
        },
        h('h3', null, t('createTitle')),
        h('label', { className: 'dcon-field' },
          h('span', null, t('nameLabel')),
          h('input', { className: 'dcon-input', value: name, placeholder: 'my-skill', onChange: (event) => setName(event.target.value) })),
        h('label', { className: 'dcon-field' },
          h('span', null, t('descLabel')),
          h('input', { className: 'dcon-input', value: description, onChange: (event) => setDescription(event.target.value) })),
        h('label', { className: 'dcon-field' },
          h('span', null, t('bodyLabel')),
          h('textarea', { className: 'dcon-textarea dcon-editor', value: body, onChange: (event) => setBody(event.target.value) })),
        h('div', { className: 'dcon-actions' },
          h('button', {
            type: 'button', className: 'dcon-btn',
            disabled: Boolean(busy) || name.trim() === '' || description.trim() === '',
            onClick: () => onCreate({ name: name.trim(), description: description.trim(), body }),
          }, t('saveBtn')),
          h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: onClose }, t('cancelBtn')))));
    }

    // ===== MCP 页 =====
    // 移植自 dsh-plugin-tool-management v0.23.0 的面板契约（引擎在 ./mcp/engine/）：
    // 单路由 op 分派、5 秒自轮询、按层级分组的可折叠列表、详情弹窗里的逐工具开关。
    // 不移植：场景锁定、会话作用域租约、访问令牌（所以也没有「显示密钥」）。
    const MCP_NOTE_MAX = 300
    const MCP_POLL_MS = 5000
    const MCP_TRANSPORT_OPTIONS = [
      { value: 'stdio', label: '本地进程（stdio）' },
      { value: 'streamable-http', label: '远程服务（streamable-http）' },
    ]
    const MCP_LEVEL_LABEL = { project: '应用级', global: '全局' }

    /** 把「路由还没生效」这类失败说成人话：405/404 基本都是宿主仍在跑旧版插件代码。 */
    function mcpHttpFailure(response, payload) {
      if (payload && typeof payload.error === 'string' && payload.error !== '') return payload.error
      if (response.status === 405 || response.status === 404) {
        return `HTTP ${response.status}（宿主里还没有新版 MCP 路由：要重启宿主才生效；页面本身已经是最新代码）`
      }
      return 'HTTP ' + response.status
    }

    async function mcpApiCall(op, args) {
      try {
        const response = await fetch('/dsh-connectors/api/mcp', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ op, args: args ?? {} }),
        })
        const text = await response.text()
        let payload = null
        if (text.trim() !== '') {
          try {
            payload = JSON.parse(text)
          } catch {
            return { ok: false, error: mcpHttpFailure(response, null) }
          }
        }
        if (payload && payload.ok === false) return payload
        if (!response.ok) return { ok: false, error: mcpHttpFailure(response, payload) }
        return payload ?? { ok: true }
      } catch (error) {
        return { ok: false, error: String(error?.message ?? error) }
      }
    }

    /** 状态点：引擎只给「配了什么 + 真注册了几个工具」，所以这四档就是能诚实说出的全部。 */
    function mcpStatusOf(row) {
      if (row.duplicate) return { tone: 'bad', text: 'Loader ID 重复' }
      if (row.disabled) return { tone: 'muted', text: '未启用' }
      if (row.liveToolCount > 0) return { tone: 'ok', text: `已启用 · ${row.liveToolCount} 个工具` }
      if (row.knownToolCount > 0) return { tone: 'warn', text: '未加载（宿主里没起这台）' }
      return { tone: 'warn', text: '无可用工具' }
    }

    function mcpKvToText(map) {
      return Object.entries(map ?? {}).map(([key, value]) => `${key}=${value}`).join('\n')
    }

    function mcpKvFromText(text) {
      const out = {}
      String(text ?? '').split(/\r?\n/).forEach((line) => {
        const trimmed = line.trim()
        if (trimmed === '' || trimmed.startsWith('#')) return
        const at = trimmed.indexOf('=')
        if (at <= 0) return
        out[trimmed.slice(0, at).trim()] = trimmed.slice(at + 1).trim()
      })
      return out
    }

    function mcpFormIssue(values) {
      const serverName = String(values.serverName ?? '').trim()
      if (!/^[A-Za-z0-9_-]{1,32}$/.test(serverName)) return '服务名需为 1-32 位字母、数字、下划线或短横线（不能有空格与中文）'
      if (values.transport === 'stdio') {
        if (String(values.command ?? '').trim() === '') return '命令不能为空'
        return ''
      }
      if (!/^https?:\/\//.test(String(values.url ?? '').trim())) return '地址需以 http:// 或 https:// 开头'
      return ''
    }

    function McpFormModal({ mode, row, busy, onClose, onSubmit }) {
      const source = row ?? {}
      const [values, setValues] = useState(() => ({
        serverName: source.serverName ?? '',
        transport: source.transport === 'stdio' ? 'stdio' : 'streamable-http',
        level: source.level === 'global' ? 'global' : 'project',
        url: source.url ?? '',
        command: source.command ?? '',
        args: Array.isArray(source.args) ? source.args.join(' ') : '',
        env: mcpKvToText(source.env),
        headers: mcpKvToText(source.headers),
        note: source.notes ?? '',
      }))
      const [issue, setIssue] = useState('')
      const masked = /•{3,}/.test(values.env) || /•{3,}/.test(values.headers) || /•{3,}/.test(values.url)
      const set = (key) => (event) => setValues((prev) => ({ ...prev, [key]: event.target.value }))
      const submit = (event) => {
        event.preventDefault()
        const problem = mcpFormIssue(values)
        if (problem !== '') return setIssue(problem)
        setIssue('')
        const stdio = values.transport === 'stdio'
        const payload = {
          serverName: values.serverName.trim(),
          transport: values.transport,
          level: values.level,
          url: stdio ? '' : values.url.trim(),
          command: stdio ? values.command.trim() : '',
          args: stdio ? values.args : '',
          env: stdio ? values.env : '',
          headers: stdio ? '' : values.headers,
          note: values.note,
        }
        if (mode === 'edit') payload.id = row.id
        onSubmit(payload)
      }
      const field = (label, control, help) => h('label', { className: 'dcon-field' },
        h('span', null, label), control, help ? h('span', { className: 'dcon-help dcon-hint' }, help) : null)
      return h('div', { className: 'dcon-modal-backdrop', onClick: busy === 'form' ? undefined : onClose },
        h('form', { className: 'dcon-modal', role: 'dialog', 'aria-modal': 'true', onClick: (event) => event.stopPropagation(), onSubmit: submit },
          h('h3', null, mode === 'edit' ? `编辑 MCP 服务：${row.serverName}` : '新增 MCP 服务'),
          masked ? h('div', { className: 'dcon-warnbox', role: 'alert' }, '该 MCP 服务的密钥已打码，可以直接更改；打码串不会被写回补丁（保存时用原值顶替）。') : null,
          issue ? h('div', { className: 'dcon-warnbox', role: 'alert' }, issue) : null,
          field('服务名', h('input', { className: 'dcon-input', value: values.serverName, onChange: set('serverName'), disabled: mode === 'edit', maxLength: 32, placeholder: 'github' }),
            mode === 'edit' ? '服务名决定工具前缀 mcp__<服务名>__，改名等于换一套工具名，所以编辑态不改。' : '1-32 位字母、数字、下划线或短横线。'),
          field('传输方式', h('select', { className: 'dcon-select', value: values.transport, onChange: set('transport') },
            MCP_TRANSPORT_OPTIONS.map((option) => h('option', { key: option.value, value: option.value }, option.label)))),
          values.transport === 'stdio'
            ? h('div', null,
              field('启动命令', h('input', { className: 'dcon-input', value: values.command, onChange: set('command'), placeholder: 'npx -y @modelcontextprotocol/server-github' })),
              field('参数（空格或换行分隔）', h('textarea', { className: 'dcon-textarea', value: values.args, onChange: set('args') })),
              field('环境变量（每行 key=value）', h('textarea', { className: 'dcon-textarea', value: values.env, onChange: set('env'), placeholder: 'GITHUB_TOKEN=xxx' })))
            : h('div', null,
              field('服务 URL', h('input', { className: 'dcon-input', value: values.url, onChange: set('url'), placeholder: 'https://host/mcp' }), '需以 http(s):// 开头。'),
              field('请求头（每行 key=value）', h('textarea', { className: 'dcon-textarea', value: values.headers, onChange: set('headers'), placeholder: 'Authorization=Bearer xxx' }))),
          field(`备注（可选，${String(values.note ?? '').length} / ${MCP_NOTE_MAX}）`,
            h('input', { className: 'dcon-input', value: values.note, onChange: set('note'), maxLength: MCP_NOTE_MAX, placeholder: '给模型看的决策提示，比如「这台要 sudo 免密」' }),
            '写进补丁旁边的备注侧车，随工具描述一起注入；留空就是没有备注。'),
          h('div', { className: 'dcon-row-actions' },
            h('button', { type: 'submit', className: 'dcon-btn', disabled: busy === 'form' || values.serverName.trim() === '' }, busy === 'form' ? '保存中…' : (mode === 'edit' ? '保存' : '添加')),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: onClose, disabled: busy === 'form' }, '取消'))))
    }

    function McpDetailModal({ row, onClose, onToolToggle, busy }) {
      const [tools, setTools] = useState(null)
      const [error, setError] = useState('')
      const [disabledState, setDisabledState] = useState('ok')
      const load = async () => {
        setError('')
        const result = await mcpApiCall('mcpm-tools', { serverName: row.serverName })
        if (result.ok === false) return setError(result.error ?? '加载工具失败')
        setTools(result.tools ?? [])
        setDisabledState(result.disabledState ?? 'ok')
      }
      useEffect(() => {
        void load()
      }, [row.serverName])
      const unknown = disabledState === 'unknown'
      const refresh = async () => {
        const result = await mcpApiCall('mcpm-tools-refresh', { serverName: row.serverName })
        if (result.ok === false) return setError(result.error ?? '刷新失败')
        setTools(result.tools ?? [])
        if (result.warning) setError(result.warning)
      }
      const configRow = (label, value) => h('div', { className: 'dcon-kv' }, h('b', null, label + '：'), value ?? '—')
      const toolRow = (tool) => {
        const locked = busy !== null || unknown
        const checked = unknown ? false : tool.enabled !== false
        return h('div', { key: tool.name, className: 'dcon-tool-row' },
          h('div', { className: 'dcon-tool-main' },
            h('div', { className: 'dcon-tool-name' }, tool.name,
              tool.stale ? h('span', { className: 'dcon-tag', title: '这个名字来自上次运行记录，服务器此刻没在跑' }, '上次运行时') : null),
            h('p', { className: 'dcon-tool-desc' }, tool.description || '（无描述）'),
            Array.isArray(tool.parameters) && tool.parameters.length > 0
              ? h('ul', { className: 'dcon-tool-params' }, tool.parameters.map((param) => h('li', { key: param.key },
                param.key + (param.required ? ' *' : '') + '　' + (param.type || 'any') + (param.description ? '　' + param.description : ''))))
              : null),
          h('label', { className: 'dcon-switch', title: unknown ? '停用表状态不可读：这些工具此刻全部不可调用，修复或重置停用表后才能开关。' : '' },
            h('input', {
              type: 'checkbox', checked, disabled: locked,
              onChange: (event) => {
                const next = event.target.checked
                void Promise.resolve(onToolToggle(row, tool, next)).then(() => load())
              },
            }),
            checked ? '开' : '关'))
      }
      return h('div', { className: 'dcon-modal-backdrop', onClick: onClose },
        h('div', { className: 'dcon-modal wide', role: 'dialog', 'aria-modal': 'true', onClick: (event) => event.stopPropagation() },
          h('h3', null, '服务详情：' + row.serverName, h('span', { className: 'dcon-badge ' + mcpStatusOf(row).tone }, mcpStatusOf(row).text)),
          unknown ? h('div', { className: 'dcon-warnbox', role: 'alert' }, '停用表状态不可读：这些工具此刻全部不可调用。可重试读取，或在确认后重置停用表（会丢掉全部逐工具开关）。') : null,
          h('div', null,
            configRow('条目 ID', row.id),
            configRow('级别', MCP_LEVEL_LABEL[row.level] ?? row.level),
            configRow('传输方式', row.transport),
            configRow('服务 URL', row.url),
            configRow('启动命令', row.command ? [row.command, ...(row.args ?? [])].join(' ') : null),
            Object.keys(row.headers ?? {}).length ? configRow('请求头', null) : null,
            Object.keys(row.headers ?? {}).length ? h('div', { className: 'dcon-kv' }, Object.entries(row.headers).map(([key, value]) => h('div', { key }, `${key}: ${value}`))) : null,
            Object.keys(row.env ?? {}).length ? configRow('环境变量', null) : null,
            Object.keys(row.env ?? {}).length ? h('div', { className: 'dcon-kv' }, Object.entries(row.env).map(([key, value]) => h('div', { key }, `${key} = ${value}`))) : null),
          h('div', null,
            h('div', { className: 'dcon-mcp-name' }, `备注（随上下文注入发给模型）`),
            row.notes ? h('p', { className: 'dcon-tool-desc' }, row.notes) : h('p', { className: 'dcon-hint' }, '当前没有备注')),
          h('div', null,
            h('div', { className: 'dcon-mcp-name' }, `工具（${tools === null ? '…' : tools.length}）`,
              h('button', { type: 'button', className: 'dcon-btn dcon-btn3', onClick: refresh }, '刷新工具')),
            h('p', { className: 'dcon-hint' }, '停用的工具对模型不可见，改动即时生效。'),
            error ? h('p', { className: 'dcon-warnbox', role: 'alert' }, error) : null,
            tools === null
              ? h('p', { className: 'dcon-hint' }, '正在获取工具列表…')
              : tools.length === 0
                ? h('p', { className: 'dcon-hint' }, '该服务暂无已注册工具。')
                : tools.map(toolRow)),
          h('div', { className: 'dcon-row-actions' }, h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: onClose }, '关闭'))))
    }

    function McpImportModal({ busy, onClose, onImport }) {
      const [text, setText] = useState('')
      const [parsed, setParsed] = useState(null)
      const [error, setError] = useState('')
      const parse = async () => {
        setError('')
        const result = await mcpApiCall('mcpm-parse-patch', { text })
        if (result.ok === false) return setError(result.error ?? '解析失败')
        setParsed(result.rows ?? [])
      }
      return h('div', { className: 'dcon-modal-backdrop', onClick: onClose },
        h('div', { className: 'dcon-modal wide', role: 'dialog', 'aria-modal': 'true', onClick: (event) => event.stopPropagation() },
          h('h3', null, '导入 MCP 服务器（补丁片段 / JSON）'),
          h('p', { className: 'dcon-hint' }, '粘贴 cordis.patch.yml 里的 MCP 条目（insert / override 都认），或 {"rows":[...]} 形状的 JSON。同名条目会被拦下，不会覆盖。'),
          h('textarea', { className: 'dcon-textarea', style: { minHeight: '160px' }, value: text, onChange: (event) => setText(event.target.value) }),
          error ? h('div', { className: 'dcon-warnbox', role: 'alert' }, error) : null,
          parsed !== null
            ? h('div', null,
              h('p', { className: 'dcon-hint' }, `解析到 ${parsed.length} 条：`),
              parsed.map((row, index) => h('div', { key: String(index), className: 'dcon-kv' }, `${row.serverName}（${row.transport}）`)))
            : null,
          h('div', { className: 'dcon-row-actions' },
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: parse, disabled: busy === 'import' || text.trim() === '' }, '解析'),
            h('button', {
              type: 'button', className: 'dcon-btn', disabled: busy === 'import' || !parsed || parsed.length === 0,
              onClick: () => onImport({ json: JSON.stringify({ rows: parsed }) }),
            }, busy === 'import' ? '导入中…' : `导入 ${parsed ? parsed.length : 0} 条`),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: onClose }, '取消'))))
    }

    function McpPage({ onStats }) {
      const [data, setData] = useState(null)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(null)
      const [toast, setToast] = useState('')
      const [search, setSearch] = useState('')
      const [level, setLevel] = useState('all')
      const [collapsed, setCollapsed] = useState([])
      const [detailId, setDetailId] = useState(null)
      const [form, setForm] = useState(null)
      const [importOpen, setImportOpen] = useState(false)
      const [confirm, setConfirm] = useState(null)
      const fingerprint = useRef('')

      const load = async () => {
        const result = await mcpApiCall('mcpm-list')
        if (result.ok === false) {
          setError(result.error ?? '读取 MCP 清单失败')
          return
        }
        setError('')
        const next = JSON.stringify(result.rows ?? [])
        if (next !== fingerprint.current) {
          fingerprint.current = next
          setData(result)
        }
      }

      useEffect(() => {
        void load()
      }, [])

      useEffect(() => {
        const timer = setInterval(() => {
          if (busy || form || importOpen || confirm) return
          void load()
        }, MCP_POLL_MS)
        return () => clearInterval(timer)
      }, [busy, form, importOpen, confirm])

      useEffect(() => {
        const rows = data?.rows ?? []
        onStats?.({
          total: rows.length,
          enabled: rows.filter((row) => !row.disabled && row.liveToolCount > 0).length,
          tools: rows.reduce((sum, row) => sum + (row.liveEnabledToolCount ?? 0), 0),
          names: rows.map((row) => row.serverName),
        })
      }, [data])

      const rows = data?.rows ?? []
      const unknown = data?.disabledState === 'unknown'
      const notify = (message) => {
        setToast(message)
        setTimeout(() => setToast(''), 4000)
      }
      const run = async (op, args, key, label) => {
        setBusy(key)
        const result = await mcpApiCall(op, args)
        setBusy(null)
        if (result.ok === false) {
          notify(`${label}失败：${result.error ?? '未知错误'}`)
          return result
        }
        notify(`${label}完成`)
        await load()
        return result
      }

      const visible = rows.filter((row) => {
        if (level !== 'all' && row.level !== level) return false
        if (search.trim() === '') return true
        const needle = search.trim().toLowerCase()
        return row.serverName.toLowerCase().includes(needle)
          || String(row.command ?? '').toLowerCase().includes(needle)
          || String(row.url ?? '').toLowerCase().includes(needle)
      })
      const groups = [
        { key: 'project', label: MCP_LEVEL_LABEL.project },
        { key: 'global', label: MCP_LEVEL_LABEL.global },
      ].map((group) => ({ ...group, rows: visible.filter((row) => row.level === group.key) })).filter((group) => group.rows.length > 0)
      const enabledCount = rows.filter((row) => !row.disabled && row.liveToolCount > 0).length
      const toolCount = rows.reduce((sum, row) => sum + (row.liveEnabledToolCount ?? 0), 0)
      const knownCount = rows.reduce((sum, row) => sum + (row.knownToolCount ?? 0), 0)
      const detail = rows.find((row) => row.id === detailId) ?? null
      const toggleCollapse = (key) => setCollapsed((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]))

      const serverRow = (row) => {
        const status = mcpStatusOf(row)
        const meta = [
          row.transport ?? '—',
          row.transport === 'stdio' ? (row.command ?? '') + ' ' + (row.args ?? []).join(' ') : (row.url ?? ''),
          `${row.liveToolCount ?? 0}/${row.knownToolCount ?? 0} 个工具`,
        ]
        return h('div', { key: row.id, className: 'dcon-mcp-row' },
          h('span', { className: 'dcon-led ' + status.tone, title: status.text }),
          h('div', { className: 'dcon-mcp-main' },
            h('div', { className: 'dcon-mcp-name' }, row.serverName,
              h('span', { className: 'dcon-badge ' + status.tone }, status.text),
              row.duplicate ? h('span', { className: 'dcon-badge bad' }, 'Loader ID 重复') : null,
              row.notes ? h('span', { className: 'dcon-tag', title: row.notes }, '有备注') : null),
            h('div', { className: 'dcon-mcp-meta' }, meta.map((item, index) => h('span', { key: String(index) }, item))),
            Array.isArray(row.liveTools) && row.liveTools.length > 0
              ? h('div', { className: 'dcon-mcp-tools' }, row.liveTools.slice(0, 8).map((name) => h('code', { key: name, className: 'dcon-code' }, name)),
                row.liveTools.length > 8 ? h('span', { className: 'dcon-hint' }, `…共 ${row.liveTools.length} 个`) : null)
              : null),
          h('div', { className: 'dcon-mcp-side' },
            h('label', { className: 'dcon-switch' },
              h('input', {
                type: 'checkbox', checked: !row.disabled, disabled: busy !== null,
                onChange: (event) => run('mcpm-set-enabled', { id: row.id, level: row.level, enabled: event.target.checked }, row.id, '启停'),
              }), '启用'),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn3', onClick: () => setDetailId(row.id) }, '详情'),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn3', onClick: () => setForm({ mode: 'edit', row }) }, '编辑'),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn3', onClick: () => setConfirm({ kind: 'restart', row }) }, '重启'),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn3', onClick: () => setConfirm({ kind: 'remove', row }) }, '删除')))
      }

      const groupBlock = (group) => h('div', { key: group.key, className: 'dcon-group' },
        h('div', { className: 'dcon-group-head', onClick: () => toggleCollapse(group.key), role: 'button', tabIndex: 0 },
          h('span', null, collapsed.includes(group.key) ? '▸' : '▾'),
          h('span', null, group.label),
          h('span', { className: 'dcon-badge info' }, `${group.rows.length}`),
          h('span', { className: 'dcon-hint' }, group.rows.length === 1 ? '1 台' : `${group.rows.length} 台`)),
        collapsed.includes(group.key) ? null : group.rows.map(serverRow))

      return h('div', { className: 'dcon-inner dcon-mcp' },
        h('div', { className: 'dcon-mcp-head' },
          h('div', null,
            h('h4', { style: { margin: 0 } }, 'MCP'),
            h('div', { className: 'dcon-mcp-stats' },
              h('span', null, '服务器 ', h('b', null, `${enabledCount}/${rows.length}`), ' 已启用'),
              h('span', null, '工具 ', h('b', null, `${toolCount}/${knownCount}`), ' 对模型可见'),
              h('span', null, `补丁：${data?.paths?.project ? '应用级 + 全局' : '—'}`))),
          h('div', { className: 'dcon-mcp-actions' },
            h('button', { type: 'button', className: 'dcon-btn', onClick: () => setForm({ mode: 'add' }), disabled: busy !== null }, '新增'),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: () => setImportOpen(true), disabled: busy !== null }, '导入'),
            h('button', {
              type: 'button', className: 'dcon-btn dcon-btn2', disabled: busy !== null,
              onClick: async () => {
                const result = await run('mcpm-export', {}, 'export', '导出')
                if (result && result.ok !== false) notify(`已导出到 ${result.outDir ?? result.path ?? 'hub/backups'}`)
              },
            }, '导出'),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', disabled: busy !== null, onClick: () => setConfirm({ kind: 'compact' }) }, '整理补丁'),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', disabled: busy !== null, onClick: () => run('mcpm-set-all', { enabled: true }, 'set-all', '全部启用') }, '全部启用'))),
        unknown ? h('div', { className: 'dcon-warnbox', role: 'alert' },
          h('div', null, '停用表状态不可读：逐工具开关现在全部不可信，工具一律对模型不可见。'),
          h('div', { className: 'dcon-row-actions' },
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: () => void load() }, '重试读取'),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: () => run('mcpm-disabled-reset', {}, 'reset', '重置停用表') }, '重置停用表'))) : null,
        error ? h('div', { className: 'dcon-warnbox', role: 'alert' }, `读取 MCP 清单失败：${error}`) : null,
        h('div', { className: 'dcon-search' },
          h('input', { className: 'dcon-input', placeholder: '按服务名、命令或地址搜索', value: search, onChange: (event) => setSearch(event.target.value) }),
          h('select', { className: 'dcon-select', value: level, onChange: (event) => setLevel(event.target.value) },
            h('option', { value: 'all' }, '全部层级'),
            h('option', { value: 'project' }, MCP_LEVEL_LABEL.project),
            h('option', { value: 'global' }, MCP_LEVEL_LABEL.global))),
        data === null
          ? h('div', { className: 'dcon-warnbox', role: 'alert' }, error ? `读取 MCP 清单失败：${error}` : '正在读取 MCP 清单…')
          : rows.length === 0
            ? h('div', { className: 'dcon-empty' }, '这两张补丁里还没有 MCP 服务器。点「新增」或「导入」写进去；保存后条目默认是停用态，确认无误再打开。')
            : groups.length === 0
              ? h('div', { className: 'dcon-empty' }, '没有匹配的服务器。')
              : groups.map(groupBlock),
        toast ? h('div', { className: 'dcon-toast', role: 'status' }, toast) : null,
        form ? h(McpFormModal, {
          key: form.mode === 'edit' ? 'edit:' + form.row.id : 'add',
          mode: form.mode, row: form.row, busy,
          onClose: () => setForm(null),
          onSubmit: async (payload) => {
            setBusy('form')
            const op = form.mode === 'edit' ? 'mcpm-edit' : 'mcpm-add'
            const result = await mcpApiCall(op, payload)
            setBusy(null)
            if (result.ok === false) {
              setToast(`${form.mode === 'edit' ? '保存' : '添加'}失败：${result.error ?? '未知错误'}`)
              return
            }
            setForm(null)
            setToast(result.warning ?? '已写入补丁')
            await load()
          },
        }) : null,
        detail ? h(McpDetailModal, {
          key: 'detail:' + detail.id,
          row: detail, busy,
          onClose: () => setDetailId(null),
          onToolToggle: async (row, tool, enabled) => {
            const result = await mcpApiCall('mcpm-tool-enabled', { serverName: row.serverName, tool: tool.name, enabled })
            if (result.ok === false) return setToast(`开关失败：${result.error ?? '未知错误'}`)
            setToast(`${tool.name} 已${enabled ? '启用' : '停用'}`)
            await load()
          },
        }) : null,
        importOpen ? h(McpImportModal, {
          busy,
          onClose: () => setImportOpen(false),
          onImport: async (payload) => {
            setBusy('import')
            const result = await mcpApiCall('mcpm-import', payload)
            setBusy(null)
            if (result.ok === false) return setToast(`导入失败：${result.error ?? '未知错误'}`)
            setImportOpen(false)
            setToast(`导入完成${Array.isArray(result.imported) ? `：${result.imported.length} 条` : ''}`)
            await load()
          },
        }) : null,
        confirm ? h('div', { className: 'dcon-modal-backdrop', onClick: () => setConfirm(null) },
          h('div', { className: 'dcon-modal', role: 'dialog', 'aria-modal': 'true', onClick: (event) => event.stopPropagation() },
            h('h3', null, confirm.kind === 'remove' ? '删除 MCP 服务' : confirm.kind === 'restart' ? '重启 MCP 服务' : '整理补丁'),
            h('p', { className: 'dcon-hint' },
              confirm.kind === 'remove'
                ? `确定要删除「${confirm.row.serverName}」？配置将从补丁文件移除、工具立即下线，不可撤销。`
                : confirm.kind === 'restart'
                  ? `重启「${confirm.row.serverName}」？会先强制停用它、等宿主反映，再按重启前的状态写回（最多约 11 秒）。`
                  : '整理补丁：删掉本插件写下的重复块与空块；备份会留在 hub/backups/。'),
            h('div', { className: 'dcon-row-actions' },
              h('button', {
                type: 'button', className: 'dcon-btn', disabled: busy !== null,
                onClick: async () => {
                  const payload = confirm.kind === 'compact' ? {} : { id: confirm.row.id, level: confirm.row.level }
                  const op = confirm.kind === 'remove' ? 'mcpm-remove' : confirm.kind === 'restart' ? 'mcpm-restart' : 'mcpm-compact'
                  const label = confirm.kind === 'remove' ? '删除' : confirm.kind === 'restart' ? '重启' : '整理'
                  await run(op, payload, 'confirm', label)
                  setConfirm(null)
                },
              }, confirm.kind === 'remove' ? '删除' : confirm.kind === 'restart' ? '重启' : '整理'),
              h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: () => setConfirm(null) }, '取消')))) : null)
    }

    function ConnectorsPanel() {
      const [tab, setTab] = useState('overview');
      const [demoItems, setItems] = useState(() => cloneItems([...INITIAL_ITEMS, ...PENS_ITEMS]));
      const [query, setQuery] = useState('');
      const [filter, setFilter] = useState('all');
      const [inspectedId, setInspectedId] = useState(null);
      const [dirty, setDirty] = useState(false);
      const [toast, setToast] = useState('');
      const [modalCat, setModalCat] = useState(null);

      const [google, setGoogle] = useState(null);
      const [googleError, setGoogleError] = useState('');
      const [running, setRunning] = useState(false);
      const request = useRef({ sequence: 0, writing: false });
      const callGoogle = async (path) => {
        const state = request.current;
        if (state.writing) return;
        const writing = path !== 'status';
        const sequence = ++state.sequence;
        state.writing = writing;
        if (writing) setRunning(true);
        try {
          const reply = await window.fetch('/dsh-connectors/api/google/' + path, {
            method: writing ? 'POST' : 'GET', cache: 'no-store',
          });
          const result = await reply.json();
          if (!reply.ok) throw new Error(result.error ?? 'Google 连接请求失败');
          if (sequence !== state.sequence) return;
          setGoogle(result);
          setGoogleError('');
        } catch (error) {
          if (sequence === state.sequence) setGoogleError(error.message);
        } finally {
          if (writing) {
            state.writing = false;
            setRunning(false);
          }
        }
      };
      useEffect(() => {
        const refresh = () => { void callGoogle('status'); };
        refresh();
        const timer = setInterval(refresh, 3000);
        return () => {
          clearInterval(timer);
          request.current.sequence++;
        };
      }, []);
      const [skillState, setSkillState] = useState(null);
      const [skillError, setSkillError] = useState('');
      const [skillBusy, setSkillBusy] = useState('');
      const [skillEditor, setSkillEditor] = useState(null);
      const [skillCreate, setSkillCreate] = useState(false);
      const loadSkills = async () => {
        try {
          const reply = await window.fetch('/dsh-connectors/api/skills', { cache: 'no-store' });
          const result = await reply.json();
          if (!reply.ok) throw new Error(result.message ?? result.error ?? '读取技能失败');
          setSkillState(result);
          setSkillError('');
        } catch (error) {
          setSkillError(error.message);
        }
      };
      useEffect(() => {
        void loadSkills();
      }, []);
      const [mcpStats, setMcpStats] = useState(null);
      useEffect(() => {
        // 概览卡片和页签徽标都要 MCP 的真实条目数：不打开 MCP 页也得先问一次宿主。
        void mcpApiCall('mcpm-list').then((result) => {
          if (result.ok === false) return;
          const rows = result.rows ?? [];
          setMcpStats({
            total: rows.length,
            enabled: rows.filter((row) => !row.disabled && row.liveToolCount > 0).length,
            names: rows.map((row) => row.serverName),
          });
        });
      }, []);
      const skillAction = async (path, body, method = 'POST') => {
        setSkillBusy(path);
        setSkillError('');
        try {
          const reply = await window.fetch('/dsh-connectors/api/skills' + path, {
            method,
            cache: 'no-store',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body),
          });
          const result = await reply.json();
          if (!reply.ok) throw new Error(result.message ?? result.error ?? '技能操作失败');
          return result;
        } finally {
          setSkillBusy('');
        }
      };
      const toggleSkill = async (item, surface) => {
        const enabled = surface === 'model' ? !item.modelInvocable : !item.userInvocable;
        try {
          await skillAction('/toggle', { name: item.name, surface, enabled });
          notify(`${item.name}：${surface === 'model' ? t('surfaceModel') : t('surfaceUser')}已${enabled ? '开启' : '关闭'}`);
          await loadSkills();
        } catch (error) {
          setSkillError(error.message);
        }
      };
      const openSkill = async (item) => {
        setSkillError('');
        try {
          const reply = await window.fetch(
            '/dsh-connectors/api/skills/content?name=' + encodeURIComponent(item.name), { cache: 'no-store' });
          const result = await reply.json();
          if (!reply.ok) throw new Error(result.message ?? result.error ?? '读取技能内容失败');
          setSkillEditor({ name: item.name, content: result.content, editable: result.editable });
        } catch (error) {
          setSkillError(error.message);
        }
      };
      const saveSkill = async () => {
        if (!skillEditor) return;
        try {
          await skillAction('/content', { name: skillEditor.name, content: skillEditor.content }, 'PUT');
          notify(`已保存 ${skillEditor.name}`);
          setSkillEditor(null);
          await loadSkills();
        } catch (error) {
          setSkillError(error.message);
        }
      };
      const createSkill = async (entry) => {
        try {
          await skillAction('/create', entry);
          notify(`已新建技能 ${entry.name}`);
          setSkillCreate(false);
          await loadSkills();
        } catch (error) {
          setSkillError(error.message);
        }
      };
      const deleteSkill = async (item) => {
        try {
          await skillAction('/delete', { name: item.name });
          notify(`${item.name} 已移入回收站`);
          await loadSkills();
        } catch (error) {
          setSkillError(error.message);
        }
      };
      const copySkill = async (item) => {
        try {
          const result = await skillAction('/copy', { name: item.name });
          notify(`已复制为我的技能：${result.skill?.name ?? item.name}`);
          await loadSkills();
        } catch (error) {
          setSkillError(error.message);
        }
      };
      const skillItems = useMemo(() => (skillState?.skills ?? []).map((skill) => ({
        id: 'skill:' + skill.name,
        category: 'skills',
        name: skill.name,
        source: sourceLabel(skill),
        transport: kindLabel(skill.kind),
        endpoint: skill.path ?? '（运行时注册）',
        scope: skill.reason ?? '可管理',
        status: skill.modelInvocable ? 'ready' : 'stopped',
        enabled: skill.modelInvocable,
        editable: skill.editable === true,
        capabilities: [],
        description: skill.description,
      })), [skillState]);
      const items = useMemo(() => [...demoItems, ...skillItems, ...(google ? [
        { name: 'Gmail', category: 'builtin', enabled: google.gmail.granted && google.gmail.enabled },
        { name: 'Google Calendar', category: 'builtin', enabled: google.calendar.granted && google.calendar.enabled },
      ] : [])], [demoItems, skillItems, google]);
      // MCP 标签始终在：没接入时页内给空态，不把入口藏起来。
      const visibleTab = tab;

      const notify = (msg) => setToast(msg);

      const counts = useMemo(() => {
        const mine = (catId) => items.filter((x) => x.category === catId && (catId !== 'skills' || x.editable));
        const result = { overview: 0 };
        for (const cat of CATEGORIES) {
          result[cat.id] = cat.id === 'mcp' ? (mcpStats?.total ?? 0) : mine(cat.id).length;
          result.overview += cat.id === 'mcp' ? (mcpStats?.total ?? 0) : mine(cat.id).length;
        }
        return result;
      }, [items, mcpStats]);

      /* 页头的状态条与概览卡片共用这一份口径。 */
      const categoryStats = (catId) => {
        if (catId === 'mcp') return { active: mcpStats?.enabled ?? 0, total: mcpStats?.total ?? 0 };
        const list = items.filter((x) => x.category === catId && (catId !== 'skills' || x.editable));
        return { active: list.filter((x) => x.enabled).length, total: list.length };
      };

      const toggleItem = (id) => {
        setItems((prev) => prev.map((item) => {
          if (item.id !== id) return item;
          const nextEnabled = !item.enabled;
          notify(`预览切换：${item.name} 已${nextEnabled ? '启用' : '停用'}（未接入宿主）`);
          return {
            ...item,
            enabled: nextEnabled,
            status: nextEnabled ? (item.status === 'stopped' ? 'standby' : item.status) : 'stopped',
          };
        }));
        setDirty(true);
      };

      const resetDemo = () => {
        setItems(cloneItems([...INITIAL_ITEMS, ...PENS_ITEMS]));
        setQuery('');
        setFilter('all');
        setInspectedId(null);
        setDirty(false);
        notify('已恢复默认示例数据');
      };

      const handlePing = (item) => {
        notify(`纯页面预览：「${item.name}」暂未接宿主后端探活`);
      };

      const handleCreate = (entry) => {
        setItems((prev) => [entry, ...prev]);
        setDirty(true);
        setModalCat(null);
        setTab(entry.category);
        notify(`已添加预览条目：${entry.name}`);
      };

      const onTabKeyDown = (event, index) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const nextIndex = event.key === 'ArrowRight'
          ? (index + 1) % TABS.length
          : (index - 1 + TABS.length) % TABS.length;
        setTab(TABS[nextIndex][0]);
      };

      const activeCategory = CATEGORIES.find((c) => c.id === visibleTab);

      return h('div', { className: 'dcon-panel' },
        h('div', { className: 'dcon-app' },
          h('div', { className: 'dcon-head' },
            h('div', { className: 'dcon-head-row' },
              h('div', { className: 'dcon-head-main' },
                h('p', { className: 'dcon-kicker' }, t('kicker')),
                h('h3', { className: 'dcon-title' },
                  t('title'),
                  h('span', { className: 'dcon-badge' }, `v${PLUGIN_VERSION}`),
                  h('span', { className: 'dcon-badge info' }, '配置与预览')),
                h('p', { className: 'dcon-sub' }, t('sub'))),
              // 状态条靠右下：挤在标题里会被压成 16px 宽的胶囊、文字溢出裁掉。
              h('div', { className: 'dcon-dots' },
                CATEGORIES.map((cat) => {
                  const stats = categoryStats(cat.id)
                  return h(StatusDot, {
                    key: cat.id,
                    tone: stats.total === 0 ? 'muted' : stats.active > 0 ? 'ok' : 'warn',
                  }, `${cat.dotLabel} ${stats.active}/${stats.total}`)
                })))),
          h('div', { className: 'dcon-tabs', role: 'tablist', 'aria-label': t('title') },
            TABS.map(([id, label], idx) => h('button', {
              key: id,
              id: `dcon-tab-${id}`,
              type: 'button',
              role: 'tab',
              'aria-selected': visibleTab === id,
              tabIndex: visibleTab === id ? 0 : -1,
              className: visibleTab === id ? 'dcon-tab on' : 'dcon-tab',
              onClick: () => setTab(id),
              onKeyDown: (e) => onTabKeyDown(e, idx),
            },
              label,
              h('span', { className: 'dcon-tab-count' }, String(counts[id] ?? 0))))),
          h('div', { className: 'dcon-body', role: 'tabpanel', 'aria-labelledby': `dcon-tab-${visibleTab}` },
            visibleTab === 'builtin'
              ? h(GoogleSettings, { data: google, action: callGoogle, running, error: googleError })
              : visibleTab === 'skills'
              ? h(SkillsView, {
                state: skillState,
                error: skillError,
                busy: skillBusy,
                query,
                onQueryChange: setQuery,
                filter,
                onFilterChange: setFilter,
                onRefresh: loadSkills,
                onToggle: toggleSkill,
                onOpen: openSkill,
                onDelete: deleteSkill,
                onCopy: copySkill,
                onCreate: () => setSkillCreate(true),
                editing: skillEditor,
                onEditChange: (content) => setSkillEditor((prev) => (prev ? { ...prev, content } : prev)),
                onSave: saveSkill,
                onCancelEdit: () => setSkillEditor(null),
              })
              : visibleTab === 'mcp'
              ? h(McpPage, { onStats: setMcpStats })
              : visibleTab === 'pens'
              ? h(PensView)
              : activeCategory
              ? h(CategoryView, {
                category: activeCategory,
                items,
                query,
                onQueryChange: setQuery,
                filter,
                onFilterChange: setFilter,
                onToggle: toggleItem,
                onInspect: setInspectedId,
                inspectedId,
                onPing: handlePing,
                onOpenAdd: (catId) => setModalCat(catId),
              })
              : h(OverviewView, {
                items,
                mcpStats,
                onGoTab: setTab,
                onOpenAdd: () => setModalCat('msp'),
              })),
          visibleTab === 'overview' || visibleTab === 'builtin' || visibleTab === 'skills' || visibleTab === 'pens' ? null : h('div', { className: 'dcon-foot' },
            visibleTab === 'mcp'
              ? null
              : h('button', { type: 'button', className: 'dcon-btn', onClick: () => setModalCat(activeCategory ? activeCategory.id : 'msp') }, t('addBtn')),
            visibleTab === 'mcp'
              ? null
              : h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: resetDemo, disabled: !dirty && !query && filter === 'all' }, t('resetBtn')),
            h('span', { className: 'spacer' }),
            visibleTab === 'mcp'
              ? h('span', { className: 'dcon-ok' }, '写操作即时生效；页面每 5 秒自动跟上宿主')
              : dirty ? h('span', { className: 'dcon-dirty' }, t('dirtyLabel')) : h('span', { className: 'dcon-ok' }, t('savedLabel'))),
          toast ? h('div', { className: 'dcon-toast-f', role: 'status', 'aria-live': 'polite' }, toast) : null,
          modalCat
            ? h(AddPreviewModal, {
              defaultCategory: modalCat,
              onClose: () => setModalCat(null),
              onCreate: handleCreate,
            })
            : null,
          skillCreate
            ? h(CreateSkillModal, {
              busy: Boolean(skillBusy),
              onClose: () => setSkillCreate(false),
              onCreate: createSkill,
            })
            : null),
        h('style', { 'data-plugin': STYLE_ID }, CSS));
    }

    /** 插头 + 技能节点图标，对齐 SurfCore 的 24x24 线性风格。 */
    function ConnectorsIcon({ size = 20 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { d: 'M12 22v-5' }),
      h('path', { d: 'M9 8V2' }),
      h('path', { d: 'M15 8V2' }),
      h('path', { d: 'M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z' }));
    }

    const inject = ['slots'];

    function apply(ctx) {
      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: 'connectors',
        inject: () => ({}),
      }, ConnectorsPanel));
      /* order 18：紧跟「上下文洞察」(16) 与「个人助手」(17) 之后，并由 sidebar-core.js 归入 VIVY工具。 */
      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: 'connectors',
        order: 18,
        label: () => t('nav'),
      }, ConnectorsIcon));
    }

    return { inject, apply, name: 'dsh-connectors' };
  },
});
