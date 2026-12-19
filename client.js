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
.dcon-code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;background:rgba(127,127,127,.10);border-radius:4px;padding:1px 5px;color:var(--dsw-alias-label-primary,#1f2329)}
.dcon-badge{display:inline-flex;align-items:center;font-size:11px;line-height:16px;padding:1px 7px;border-radius:999px;background:rgba(127,127,127,.14);color:var(--dsw-alias-label-secondary,rgba(0,0,0,.72));font-weight:500}
.dcon-badge.ok{background:rgba(47,191,113,.16);color:var(--dsw-alias-label-primary,#1f2329)}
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
.dcon-ok{color:var(--dsw-alias-label-secondary,rgba(0,0,0,.72));font-size:12px}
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
.dcon-mcp-group{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));border-radius:10px;overflow:hidden;margin-bottom:10px}
.dcon-mcp-group-head{display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(127,127,127,.06);font-size:12px;font-weight:600;cursor:pointer;user-select:none}
.dcon-mcp-group-head .dcon-badge{margin-left:2px}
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
/* MSP：核心与网络控制台。结构复用 dcon-*，这里只补关系图、行与表单的专属类。 */
.dcon-msp-graph{display:block;width:100%;height:auto;max-height:340px;color:var(--dsw-alias-label-secondary,rgba(0,0,0,.65))}
.dcon-msp-graph text{fill:currentColor}
.dcon-msp-graph .dcon-msp-graph-caption{font-size:10px;opacity:.55}
.dcon-msp-graph .dcon-msp-graph-legend{font-size:10px;opacity:.55}
.dcon-msp-graph .dcon-msp-graph-node-count{font-size:10px;opacity:.85}
.dcon-msp-graph .dcon-msp-graph-node-label{font-size:10.5px;opacity:.8}
.dcon-msp-graph .dcon-msp-graph-node-label.offline{opacity:.5}
.dcon-msp-graph .dcon-msp-graph-self-text{fill:var(--dsw-alias-label-primary-foreground,#fff);font-size:10.5px}
.dcon-msp-graph .dcon-msp-graph-self-halo{fill:var(--dsw-alias-brand-primary,#2f6fed);opacity:.16}
.dcon-msp-graph .dcon-msp-graph-self{fill:var(--dsw-alias-brand-primary,#2f6fed)}
.dcon-msp-graph .dcon-msp-graph-self-label{font-size:10px;opacity:.6}
.dcon-msp-graph .dcon-msp-graph-a2a{fill:var(--dsw-alias-brand-primary,#2f6fed);font-size:9px;font-weight:600}
.dcon-msp-graph .dcon-msp-graph-node-a2a-label{fill:var(--dsw-alias-brand-primary,#2f6fed);font-size:10.5px}
.dcon-msp-edge{fill:none;stroke-linecap:round;opacity:.95}
.dcon-msp-edge.observed{stroke:var(--dsw-alias-brand-primary,#2f6fed);stroke-width:2}
.dcon-msp-edge.reported{stroke:var(--dsw-alias-state-success-primary,#1d8a50);stroke-width:1.8}
.dcon-msp-edge.inferred{stroke:rgba(127,127,127,.55);stroke-width:1.2;stroke-dasharray:5 4;opacity:.7}
.dcon-msp-node{fill:transparent;stroke:rgba(127,127,127,.6);stroke-width:1.6;stroke-dasharray:3 3}
.dcon-msp-node.online{fill:var(--dsw-alias-bg-layer-3,rgba(127,127,127,.09));stroke:var(--dsw-alias-state-success-primary,#1d8a50);stroke-dasharray:none}
.dcon-msp-node.a2a{stroke:var(--dsw-alias-brand-primary,#2f6fed);stroke-width:2.2}
.dcon-msp-node.a2a.offline{stroke:rgba(47,111,237,.45);stroke-dasharray:3 3}
.dcon-msp-form{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}
.dcon-msp-input-path{width:170px}
.dcon-msp-input-session{width:240px}
.dcon-msp-input-throttle{width:64px}
.dcon-msp-observed{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.dcon-msp-pending-form{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dcon-msp-pending-form .dcon-input{flex:1;min-width:180px}
.dcon-msp-call{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 0;font-size:12px}
.dcon-msp-call+.dcon-msp-call{border-top:.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22))}
.dcon-msp-tool-list{display:flex;flex-direction:column;margin-top:2px}
.dcon-msp-tool-list .dcon-tool-row:first-child{border-top:none}
.dcon-msp-node-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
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
        sub: '在一个工作台里查看 MSP 核心与 MSP 网络控制台、技能、MCP 与 PENS 接入。',
        searchPlaceholder: '搜索名称、ID、协议或描述…',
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
        skillsDefaultEmpty: '默认视图没有自己的或自主进化的技能；系统级只读技能可点「显示系统级技能」查看。',
        mineGroup: '我的技能（DSH_HOME/skills，可改）',
        evolvedGroup: '自主进化技能（continual-harness 发布，只读）',
        otherGroup: '系统级技能（内置 / 项目 / 插件注册，只读）',
        systemSkillsShow: '显示系统级技能',
        systemSkillsHide: '隐藏系统级技能',
        overviewNote: 'MSP核心 与 MSP 网络控制台读宿主 MSP 实况；技能与 MCP 列 DIVA 自身接入；PENS 经 MSP 万能出口读取独立 PENS Host 实况。',
        surfaceModel: '模型可见',
        surfaceUser: '用户可调用',
        nameLabel: '技能名（kebab-case）',
        descLabel: '一句话描述',
        bodyLabel: '正文（Markdown，可选）',
        createTitle: '新建技能',
        readOnlyEdit: '这个技能不在我的技能目录里，内容只读；要改就先「复制为我的技能」。',
        registryIncomplete: '技能注册表本次读取不完整，列表可能缺项，点刷新重试。',
        pathLabel: '路径',
      },
      en: {
        nav: 'Skills & Connectors',
        kicker: 'DIVA · Skills & Connectors',
        title: 'Skills & Connectors',
        sub: 'Inspect MSP Core, the MSP network console, DIVA skills, MCP, and PENS in one place.',
        searchPlaceholder: 'Search name, id, transport, or description…',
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
        skillsDefaultEmpty: 'No personal or autonomous-evolution skills are shown; use "Show system-level skills" to view read-only system skills.',
        mineGroup: 'My skills ($DSH_HOME/skills, editable)',
        evolvedGroup: 'Autonomous-evolution skills (published by continual-harness, read-only)',
        otherGroup: 'System-level skills (bundled / project / plugin, read-only)',
        systemSkillsShow: 'Show system-level skills',
        systemSkillsHide: 'Hide system-level skills',
        overviewNote: 'MSP Core and the MSP console read live MSP state; skills and MCP list DIVA-owned connections; PENS connects to the standalone PENS Host via MSP.',
        surfaceModel: 'Model visible',
        surfaceUser: 'User invocable',
        nameLabel: 'Name (kebab-case)',
        descLabel: 'One-line description',
        bodyLabel: 'Body (Markdown, optional)',
        createTitle: 'New skill',
        readOnlyEdit: 'This skill lives outside my skills directory, so its content is read-only; copy it to my skills first.',
        registryIncomplete: 'The skill registry look-up was incomplete; refresh to retry.',
        pathLabel: 'Path',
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
        id: 'mspcore',
        label: 'MSP核心',
        dotLabel: 'MSP',
        badge: 'MSP Core',
        summary: 'MSP 接入了哪些节点、它们映射出了哪些外部能力，以及 MSP 当前状态。',
        boundary: '只读展示 /msp/state；节点启停、信号路由与通知在「MSP」页。',
      },
      {
        id: 'skills',
        label: '技能',
        dotLabel: '技能',
        badge: 'Skill',
        summary: 'DIVA 自己的技能：DSH_HOME/skills 我的技能、工作区/项目/插件注册的系统技能，以及 continual-harness 自主进化发布的技能；启停写回 SKILL.md。',
        boundary: '清单所有权归宿主技能注册表。面板只写 DSH_HOME/skills 下的文件（删除进回收站），插件、外部目录与自主进化技能只读，可复制成自己的副本；MSP 映射的外部能力不在这一页。',
        endpointLabel: '来源路径',
      },
      {
        id: 'mcp',
        label: 'MCP',
        dotLabel: 'MCP',
        badge: 'MCP',
        summary: 'DIVA 自己接入的 MCP 服务器：清单读自 profile 与全局两张 cordis.patch.yml，保存、启停、逐工具开关都直接写那份补丁与它旁边的侧车，不需要手改 YAML。',
        boundary: '只列 DIVA 自己的 MCP 接入，不含 MSP 节点映射的外部能力。写的是补丁文件（新增条目、启停覆盖块、逐工具停用表），改完要求宿主重启才装载；没有接服务器时这一页给空态，入口始终保留。',
        endpointLabel: '已注册工具',
      },
      {
        id: 'msp',
        label: 'MSP 网络',
        dotLabel: 'MSP',
        badge: 'MSP',
        summary: 'MSP 网络控制台（原独立 MSP 页）：节点/工具关系、节点启停、信号路由、通知开关、A2A 待处理与最近调用。',
        boundary: '数据来自 dsh-msp 宿主的 /msp/* 路由；原来的独立侧栏入口已并入这里。',
      },
      {
        id: 'pens',
        label: 'PENS',
        dotLabel: 'PENS',
        badge: 'PENS',
        summary: 'PENS Host 作为独立本机宿主运行能力包（MCP / MSP / 前后端一体 / 纯 SKILL），经 MSP 万能出口接入 DIVA 与 Superagent。',
        boundary: '状态与生命周期归 PENS Host，DIVA 只做只读展示与审批确认；离线时如实显示离线，不伪造能力。',
        endpointLabel: 'MSP 万能出口',
      },
    ];

    const TABS = [
      ['overview', '概览'],
      ...CATEGORIES.map((c) => [c.id, c.label]),
    ];

    

    

    /* PENS 真实连接：经 /dsh-pens/api/* 读取本机独立 PENS Host（MSP 万能出口）的实况，离线时不伪造数据。 */
    async function fetchPensSnapshot() {
      const reqJson = async (url) => {
        try {
          const res = await fetch(url, { credentials: 'same-origin' });
          const data = await res.json().catch(() => ({}));
          return { ok: res.ok, status: res.status, data };
        } catch (err) {
          return { ok: false, status: 0, data: { error: { code: 'NETWORK_ERROR', message: String(err?.message || err) } } };
        }
      };
      const [statusRes, catalogRes, skillsRes, approvalsRes] = await Promise.all([
        reqJson('/dsh-pens/api/status'),
        reqJson('/dsh-pens/api/catalog'),
        reqJson('/dsh-pens/api/skills'),
        reqJson('/dsh-pens/api/approvals'),
      ]);
      const online = Boolean(statusRes.ok && statusRes.data?.online);
      return {
        online,
        status: statusRes.data || null,
        abilities: online && Array.isArray(catalogRes.data?.abilities) ? catalogRes.data.abilities : [],
        skills: online && Array.isArray(skillsRes.data?.skills) ? skillsRes.data.skills : [],
        approvals: online && Array.isArray(approvalsRes.data?.approvals) ? approvalsRes.data.approvals : [],
        error: online ? null : (statusRes.data?.last_error || catalogRes.data?.error?.message || 'PENS Host 离线'),
      };
    }
    const isEvolvedSkill = (skill) => skill?.provider === 'harness-owner';
    const isVisibleSkill = (skill) => skill?.editable === true || isEvolvedSkill(skill);
    const PENS_SOURCE_LABEL = 'PENS 能力包';
    const isPensSkill = (skill) => skill?.provider === 'pens' || skill?.source === 'pens';
    const mspPeersOf = (state) => Array.isArray(state?.peers) ? state.peers : [];
    const mspToolCountOf = (state) => mspPeersOf(state).reduce((sum, peer) => sum + (Array.isArray(peer.tools) ? peer.tools.length : 0), 0);
    const mspAgentsOf = (state) => (Array.isArray(state?.a2a?.agents) ? state.a2a.agents : [])
      .filter((agent) => agent.source === 'http' || (Array.isArray(agent.skills) && agent.skills.length > 0));
    const mspEndpointText = (endpoint) => endpoint && typeof endpoint === 'object'
      ? `${endpoint.host ?? '?'}:${endpoint.port ?? '?'}`
      : String(endpoint ?? '—');
    const mspUptimeText = (startedAt) => {
      const age = Date.now() - Number(startedAt);
      if (!Number.isFinite(age) || age < 0) return '—';
      const minutes = Math.floor(age / 60000);
      if (minutes < 1) return '不到 1 分钟';
      const hours = Math.floor(minutes / 60);
      return hours > 0 ? `${hours} 小时 ${minutes % 60} 分钟` : `${minutes} 分钟`;
    };

    

    function StatusDot({ tone, children }) {
      const cls = tone === 'ok' ? 'ok' : tone === 'warn' ? 'warn' : tone === 'bad' ? 'bad' : '';
      return h('span', { className: `dcon-dot ${cls}`.trim() }, h('i'), children);
    }

    function OverviewView({ msp, mspError, skillState, mcpStats, pensSnapshot, onGoTab }) {
      const peers = mspPeersOf(msp);
      const online = peers.filter((peer) => peer.connected).length;
      const tools = mspToolCountOf(msp);
      const agents = mspAgentsOf(msp).length;
      const visibleSkills = (skillState?.skills ?? []).filter(isVisibleSkill);
      const pensOnline = Boolean(pensSnapshot?.online);
      const pensAbilityCount = Array.isArray(pensSnapshot?.abilities) ? pensSnapshot.abilities.length : 0;
      const pensSkillCount = Array.isArray(pensSnapshot?.skills) ? pensSnapshot.skills.length : 0;
      const skillActive = visibleSkills.filter((skill) => skill.modelInvocable).length;
      const mcpTotal = mcpStats?.total ?? 0;
      const mcpActive = mcpStats?.enabled ?? 0;
      const pending = Array.isArray(msp?.pendingInputs) ? msp.pendingInputs.length : 0;
      const discovered = Array.isArray(msp?.discovered) ? msp.discovered.length : 0;
      const mspMetric = msp ? `${online}/${peers.length} 节点在线` : mspError ? '读取失败' : '读取中';
      const mspTone = msp ? (peers.length === 0 ? 'muted' : online > 0 ? 'ok' : 'warn') : mspError ? 'bad' : 'muted';
      const cards = [
        {
          cat: CATEGORIES.find((cat) => cat.id === 'mspcore'),
          names: peers.map((peer) => peer.nodeId),
          metric: mspMetric,
          tone: mspTone,
          entriesLabel: '当前节点',
          hint: msp ? `工具 ${tools} 个 · A2A agent ${agents} 个 · 发现 ${discovered} 个` : null,
        },
        {
          cat: CATEGORIES.find((cat) => cat.id === 'skills'),
          names: visibleSkills.map((skill) => skill.name),
          metric: `${skillActive}/${visibleSkills.length} 启用`,
          tone: visibleSkills.length === 0 ? 'muted' : skillActive > 0 ? 'ok' : 'warn',
          entriesLabel: '当前技能',
          hint: '只计 DIVA 自有技能；PENS 能力包在技能页单独分组',
        },
        {
          cat: CATEGORIES.find((cat) => cat.id === 'mcp'),
          names: (mcpStats?.names ?? []).filter(Boolean),
          metric: `${mcpActive}/${mcpTotal} 启用`,
          tone: mcpTotal === 0 ? 'muted' : mcpActive > 0 ? 'ok' : 'warn',
          entriesLabel: '当前服务',
          hint: '只计 DIVA 自接 MCP；PENS 能力包在 MCP 页单独分组',
        },
        {
          cat: CATEGORIES.find((cat) => cat.id === 'msp'),
          names: peers.map((peer) => peer.nodeId),
          metric: msp ? (pending > 0 ? `${pending} 项待处理` : `${online}/${peers.length} 节点在线`) : (mspError ? '读取失败' : '读取中'),
          tone: pending > 0 ? 'warn' : mspTone,
          entriesLabel: '当前节点',
          hint: msp ? `工具 ${tools} 个 · 信号${msp?.signals?.inbound ? '开' : '关'}` : null,
        },
        {
          cat: CATEGORIES.find((cat) => cat.id === 'pens'),
          names: ['pens_catalog', 'pens_attach', 'pens_observe', 'pens_act'],
          metric: pensSnapshot ? (pensOnline ? `${pensAbilityCount} 能力 · ${pensSkillCount} 技能` : '离线') : '读取中',
          tone: pensSnapshot ? (pensOnline ? (pensAbilityCount > 0 ? 'ok' : 'muted') : 'warn') : 'muted',
          entriesLabel: '恒定工具',
          hint: pensSnapshot ? (pensOnline ? '来源：PENS 能力包 · MSP 万能出口' : 'PENS Host 离线') : null,
        },
      ];
      const summary = msp
        ? `${online}/${peers.length} 个 MSP 节点在线 · ${visibleSkills.length} 个 DIVA 技能 · ${mcpTotal} 个 DIVA MCP 服务`
        : `${visibleSkills.length} 个 DIVA 技能 · ${mcpTotal} 个 DIVA MCP 服务 · MSP ${mspError ? '读取失败' : '读取中'}`;
      return h('div', { className: 'dcon-inner' },
        h('div', { className: 'dcon-infobox' }, t('overviewNote')),
        h('div', { className: 'dcon-group' },
          '能力与连接器总览',
          h('small', null, summary)),
        h('div', { className: 'dcon-grid' },
          cards.map(({ cat, names, metric, tone, entriesLabel, hint }) => {
            const more = names.length > 2 ? ` +${names.length - 2}` : '';
            return h('div', { className: 'dcon-card', key: cat.id },
              h('div', { className: 'dcon-card-head' },
                h('h4', null, cat.label, h('span', { className: 'dcon-badge info' }, cat.badge)),
                h(StatusDot, { tone }, metric)),
              h('p', null, cat.summary),
              hint ? h('div', { className: 'dcon-meta' }, hint) : null,
              h('div', { className: 'dcon-kv' },
                h('span', null, entriesLabel),
                h('span', null, names.slice(0, 2).join(' · ') + more || '暂无')),
              h('div', { className: 'dcon-actions' },
                h('button', {
                  type: 'button',
                  className: 'dcon-btn dcon-btn2',
                  onClick: () => onGoTab(cat.id),
                }, `进入${cat.label}`)));
          })));
    }

    /* PENS 页：对接 /dsh-pens/api/* 展示真实 PENS Host 状态、待审批写动作、Ability 目录与自动发现 Skills。 */
    function PensView({ snapshot, loading, onRefresh }) {
      const [busyApproval, setBusyApproval] = useState(null);
      const [notice, setNotice] = useState(null);

      const decide = async (approvalId, decision) => {
        setBusyApproval(approvalId);
        setNotice(null);
        try {
          const res = await fetch('/dsh-pens/api/approvals/decide', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ approval_id: approvalId, decision }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            setNotice({ tone: 'bad', text: `审批操作失败：${data?.error?.message || data?.error || res.status}` });
          } else {
            setNotice({
              tone: decision === 'approve' ? 'ok' : 'warn',
              text: decision === 'approve'
                ? `已批准并执行 ${data.ability_id}.${data.action}`
                : `已拒绝 ${data.ability_id}.${data.action}`,
            });
          }
        } catch (err) {
          setNotice({ tone: 'bad', text: `请求异常：${String(err?.message || err)}` });
        } finally {
          setBusyApproval(null);
          await onRefresh();
        }
      };

      const online = Boolean(snapshot?.online);
      const abilities = snapshot?.abilities ?? [];
      const skills = snapshot?.skills ?? [];
      const approvals = snapshot?.approvals ?? [];
      const skillsByBundle = useMemo(() => {
        const map = new Map();
        for (const sk of skills) {
          const key = sk.bundle_id || 'unknown';
          if (!map.has(key)) map.set(key, []);
          map.get(key).push(sk);
        }
        return [...map.entries()];
      }, [skills]);

      const hostTone = loading && !snapshot ? 'muted' : (online ? 'ok' : 'warn');
      const hostText = loading && !snapshot ? '检测中' : (online ? '已连接' : '离线');

      return h('div', { className: 'dcon-inner' },
        h('div', { className: 'dcon-infobox' },
          online
            ? 'PENS Host 已通过本机 MSP 万能出口连接。Agent 侧只见 4 个恒定工具（pens_catalog / pens_attach / pens_observe / pens_act），高风险写动作在此页确认批准后放行。'
            : 'PENS Host 当前离线。请在终端运行 npm run pens:start 启动独立 PENS Host，然后点击「刷新连接」（无需重启 DIVA）。'),
        notice ? h('div', { className: 'dcon-infobox' }, notice.text) : null,
        h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' },
            h('h4', null, 'PENS Host', h('span', { className: 'dcon-badge info' }, 'MSP 万能出口')),
            h(StatusDot, { tone: hostTone }, hostText)),
          h('p', null, '独立本机宿主，负责 Bundle 扫描、MCP 导入、完整度判定、租约审批与 Skill 自动发现。'),
          h('div', { className: 'dcon-kv' }, h('span', null, 'MSP 端点'), h('span', null, online && snapshot?.status?.msp_port ? `127.0.0.1:${snapshot.status.msp_port}` : '—')),
          h('div', { className: 'dcon-kv' }, h('span', null, 'Host 版本'), h('span', null, snapshot?.status?.host_version || '—')),
          h('div', { className: 'dcon-kv' }, h('span', null, 'PENS_HOME'), h('span', null, snapshot?.status?.pens_home || '—')),
          h('div', { className: 'dcon-kv' }, h('span', null, '实况摘要'), h('span', null, online ? `Ability ${abilities.length} 项 · 自动发现 Skills ${skills.length} 项 · 待审批 ${approvals.length} 项` : (snapshot?.error || '未连接'))),
          h('div', { className: 'dcon-actions' },
            h('button', {
              type: 'button',
              className: 'dcon-btn dcon-btn2',
              disabled: loading,
              onClick: onRefresh,
            }, loading ? '刷新中…' : '刷新连接'))),
        approvals.length > 0
          ? h('div', { className: 'dcon-card' },
            h('div', { className: 'dcon-card-head' },
              h('h4', null, '待审批动作', h('span', { className: 'dcon-badge warn' }, '需人工确认')),
              h('span', { className: 'dcon-count' }, `${approvals.length} 项`)),
            h('div', { className: 'dcon-pens-list' },
              approvals.map((item) => h('div', { className: 'dcon-pens-row', key: item.approval_id },
                h('div', { className: 'dcon-pens-main' },
                  h('div', { className: 'dcon-pens-name' },
                    `${item.ability_id} · ${item.action}`,
                    h('span', { className: 'dcon-tag' }, item.action_class)),
                  h('div', { className: 'dcon-pens-sub' }, JSON.stringify(item.arguments || {}))),
                h('div', { className: 'dcon-actions' },
                  h('button', {
                    type: 'button',
                    className: 'dcon-btn',
                    disabled: busyApproval === item.approval_id,
                    onClick: () => decide(item.approval_id, 'approve'),
                  }, '批准执行'),
                  h('button', {
                    type: 'button',
                    className: 'dcon-btn dcon-btn2',
                    disabled: busyApproval === item.approval_id,
                    onClick: () => decide(item.approval_id, 'deny'),
                  }, '拒绝'))))))
          : null,
        h('div', { className: 'dcon-pens-split' },
          h('div', { className: 'dcon-card' },
            h('div', { className: 'dcon-card-head' },
              h('h4', null, '能力目录', h('span', { className: 'dcon-badge info' }, 'Ability')),
              h('span', { className: 'dcon-count' }, `${abilities.length} 项`)),
            h('p', null, '经 PENS Host 判定完整度的真实 Ability，Agent 经 pens_attach 获取完整 schema。'),
            abilities.length === 0
              ? h('div', { className: 'dcon-pens-sub' }, online ? '当前没有已导入的 Ability。' : 'Host 离线，暂无数据。')
              : h('div', { className: 'dcon-pens-list' },
                abilities.map((ab) => {
                  const ready = ab.complete && ab.status === 'ready';
                  const tone = ready ? 'ok' : (ab.complete ? 'warn' : 'bad');
                  const statusLabel = ready ? '就绪' : (ab.complete ? ab.status : '不完整');
                  return h('div', { className: 'dcon-pens-row', key: ab.id },
                    h('div', { className: 'dcon-pens-main' },
                      h('div', { className: 'dcon-pens-name' },
                        ab.title || ab.id,
                        h('span', { className: 'dcon-tag' }, ab.source?.type || 'unknown'),
                        h('span', { className: 'dcon-tag' }, `${ab.action_count ?? 0} actions`)),
                      h('div', { className: 'dcon-pens-sub' },
                        ab.complete
                          ? (ab.description || `bundle: ${ab.provenance?.bundle_id || ab.id}`)
                          : `缺失：${(ab.missing || []).join('; ')}`)),
                    h(StatusDot, { tone }, statusLabel));
                }))),
          h('div', { className: 'dcon-card' },
            h('div', { className: 'dcon-card-head' },
              h('h4', null, '自动发现技能', h('span', { className: 'dcon-badge info' }, 'msp/skills')),
              h('span', { className: 'dcon-count' }, `${skills.length} 项`)),
            h('p', null, '来自 PENS 包目录的纯 SKILL 与附带技能，随包自动发现并按需读取。'),
            skillsByBundle.length === 0
              ? h('div', { className: 'dcon-pens-sub' }, online ? '当前没有自动发现的 Skills。' : 'Host 离线，暂无数据。')
              : h('div', { className: 'dcon-pens-list' },
                skillsByBundle.map(([bundleId, list]) => h('div', { className: 'dcon-pens-row', key: bundleId },
                  h('div', { className: 'dcon-pens-main' },
                    h('div', { className: 'dcon-pens-name' },
                      bundleId,
                      h('span', { className: 'dcon-tag' }, `${list.length} 个技能`)),
                    h('div', { className: 'dcon-pens-sub' },
                      list.slice(0, 6).map((s) => s.name).join(' · ') + (list.length > 6 ? ` +${list.length - 6}` : ''))),
                  h(StatusDot, { tone: 'ok' }, '已发现')))))));
    }

    const SOURCE_LABELS = {
      'project-dsh': '项目 .dsh/skills',
      'project-agents': '项目 .agents/skills',
      'user-dsh': '我的技能（DSH_HOME/skills）',
      'user-agents': '用户 .agents/skills',
      custom: '自定义目录',
      bundled: '内置技能',
      runtime: '插件注册',
      pens: PENS_SOURCE_LABEL,
    };

    function sourceLabel(item) {
      if (isEvolvedSkill(item)) return '自主进化（continual-harness）';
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
        h('span', { className: 'dcon-badge' + (isEvolvedSkill(item) ? ' info' : '') }, sourceLabel(item)));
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

    /** PENS 能力包经 msp/skills 自动发现的只读技能行：只展示，不参与编辑/复制。 */
    function PensSkillRow({ item }) {
      return h('div', { className: 'dcon-item' },
        h('div', { className: 'dcon-item-main' },
          h('div', { className: 'dcon-item-title' },
            item.name,
            h('span', { className: 'dcon-badge info' }, PENS_SOURCE_LABEL),
            h('span', { className: 'dcon-badge' }, '只读')),
          h('div', { className: 'dcon-item-desc' }, item.description || '（无描述）'),
          h('div', { className: 'dcon-meta' },
            h('span', null, '来源：PENS Host · msp/skills 自动发现'))));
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
      const divaSkills = state.skills.filter((item) => !isPensSkill(item));
      const pensSkills = state.skills.filter((item) => isPensSkill(item));
      const matchesFilter = (item) => {
        if (filter === 'enabled' && !item.modelInvocable) return false;
        if (filter === 'disabled' && item.modelInvocable) return false;
        if (keyword === '') return true;
        return [item.name, item.description, item.source, item.path, item.provider]
          .some((value) => String(value ?? '').toLowerCase().includes(keyword));
      };
      const matches = divaSkills.filter(matchesFilter);
      const pensMatches = pensSkills.filter(matchesFilter);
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
      const evolved = matches.filter((item) => !item.editable && isEvolvedSkill(item));
      const others = matches.filter((item) => !item.editable && !isEvolvedSkill(item));
      const allEvolved = divaSkills.filter((item) => !item.editable && isEvolvedSkill(item));
      const allOthers = divaSkills.filter((item) => !item.editable && !isEvolvedSkill(item));
      const visible = showSystem ? matches : [...mine, ...evolved];
      const pensGroup = pensMatches.length === 0 ? null : h('div', null,
        h('div', { className: 'dcon-group' }, `${PENS_SOURCE_LABEL}（只读）`, h('small', null, `${pensMatches.length} 项 · 来源：PENS Host`)),
        h('div', { className: 'dcon-list' }, pensMatches.map((item) => h(PensSkillRow, { key: item.name, item }))));
      return h('div', { className: 'dcon-inner' },
        error ? h('p', { className: 'dcon-warnbox', role: 'alert' }, error) : null,
        h('div', { className: 'dcon-infobox' },
          `共 ${divaSkills.length} 项 DIVA 技能；可改 ${divaSkills.filter((item) => item.editable).length} 项；自主进化 ${allEvolved.length} 项。${pensSkills.length > 0 ? `PENS 能力包另有 ${pensSkills.length} 项（只读，来源：PENS Host），列在下方。` : ''}清单来自宿主技能注册表（${state.registry ? '已连接' : '未连接，只显示磁盘扫描'}）。`,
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
          }, `${showSystem ? t('systemSkillsHide') : t('systemSkillsShow')}（${allOthers.length}）`),
          h('button', { type: 'button', className: 'dcon-btn dcon-btn2', disabled: Boolean(busy), onClick: onRefresh }, t('refreshBtn')),
          h('button', { type: 'button', className: 'dcon-btn', onClick: onCreate }, `+ ${t('newSkillBtn')}`)),
        group(t('mineGroup'), mine),
        group(t('evolvedGroup'), evolved),
        pensGroup,
        showSystem ? group(t('otherGroup'), others) : null,
        visible.length === 0 && pensMatches.length === 0
          ? h('div', { className: 'dcon-empty' }, matches.length === 0 ? t('skillsEmpty') : t('skillsDefaultEmpty'))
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

    function McpPage({ onStats, pensSnapshot }) {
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

      const needle = search.trim().toLowerCase()
      const visible = rows.filter((row) => {
        if (level !== 'all' && row.level !== level) return false
        if (needle === '') return true
        return row.serverName.toLowerCase().includes(needle)
          || String(row.command ?? '').toLowerCase().includes(needle)
          || String(row.url ?? '').toLowerCase().includes(needle)
      })
      const pensMcp = (Array.isArray(pensSnapshot?.abilities) ? pensSnapshot.abilities : [])
        .filter((ability) => ability?.source?.type === 'mcp')
      const visiblePensMcp = pensMcp.filter((ability) => {
        if (needle === '') return true
        return [ability.title, ability.id, ability.description, ability.source?.server, ability.provenance?.bundle_id]
          .some((value) => String(value ?? '').toLowerCase().includes(needle))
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

      const groupBlock = (group) => h('div', { key: group.key, className: 'dcon-mcp-group' },
        h('div', { className: 'dcon-mcp-group-head', onClick: () => toggleCollapse(group.key), role: 'button', tabIndex: 0 },
          h('span', null, collapsed.includes(group.key) ? '▸' : '▾'),
          h('span', null, group.label),
          h('span', { className: 'dcon-badge info' }, `${group.rows.length}`),
          h('span', { className: 'dcon-hint' }, group.rows.length === 1 ? '1 台' : `${group.rows.length} 台`)),
        collapsed.includes(group.key) ? null : group.rows.map(serverRow))

      const pensAbilityRow = (ability) => {
        const ready = Boolean(ability?.complete) && ability?.status === 'ready'
        const status = ready
          ? { tone: 'ok', text: '就绪' }
          : ability?.complete ? { tone: 'warn', text: ability?.status || '未就绪' } : { tone: 'bad', text: '不完整' }
        const bundle = ability?.provenance?.bundle_id || ability?.source?.server || ability?.id || '—'
        const meta = [
          '来源：PENS Host',
          'MCP',
          `${ability?.action_count ?? 0} 个动作`,
          `来源包：${bundle}`,
        ]
        return h('div', { key: `pens-${ability.id}`, className: 'dcon-mcp-row' },
          h('span', { className: 'dcon-led ' + status.tone, title: status.text }),
          h('div', { className: 'dcon-mcp-main' },
            h('div', { className: 'dcon-mcp-name' },
              ability?.title || ability?.id,
              h('span', { className: 'dcon-badge info' }, PENS_SOURCE_LABEL),
              h('span', { className: 'dcon-badge ' + status.tone }, status.text)),
            h('div', { className: 'dcon-mcp-meta' }, meta.map((item, index) => h('span', { key: String(index) }, item))),
            ability?.description ? h('div', { className: 'dcon-hint' }, ability.description) : null))
      }

      const pensGroup = visiblePensMcp.length === 0 ? null : h('div', { key: 'pens-package', className: 'dcon-mcp-group' },
        h('div', { className: 'dcon-mcp-group-head', onClick: () => toggleCollapse('pens-package'), role: 'button', tabIndex: 0 },
          h('span', null, collapsed.includes('pens-package') ? '▸' : '▾'),
          h('span', null, `${PENS_SOURCE_LABEL}（只读）`),
          h('span', { className: 'dcon-badge info' }, `${visiblePensMcp.length}`),
          h('span', { className: 'dcon-hint' }, '来源：PENS Host')),
        collapsed.includes('pens-package') ? null : h('div', null, visiblePensMcp.map(pensAbilityRow)))

      return h('div', { className: 'dcon-inner dcon-mcp' },
        h('div', { className: 'dcon-mcp-head' },
          h('div', null,
            h('h4', { style: { margin: 0 } }, 'MCP'),
            h('div', { className: 'dcon-mcp-stats' },
              h('span', null, 'DIVA 服务器 ', h('b', null, `${enabledCount}/${rows.length}`), ' 已启用'),
              h('span', null, 'DIVA 工具 ', h('b', null, `${toolCount}/${knownCount}`), ' 对模型可见'),
              h('span', null, `补丁：${data?.paths?.project ? '应用级 + 全局' : '—'}`)),
            h('p', { className: 'dcon-hint' }, '这里的状态统计只算 DIVA 自己接入的 MCP 服务器；PENS 能力包导入的 MCP Ability 单列在下方（只读）并标注来源，MSP 节点映射的外部能力在「MSP核心」。')),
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
            ? h('div', { className: 'dcon-empty' }, 'DIVA 的 MCP 补丁里还没有服务器。点「新增」或「导入」写进去；保存后条目默认是停用态，确认无误再打开。')
            : groups.length === 0
              ? h('div', { className: 'dcon-empty' }, 'DIVA 的 MCP 补丁里没有匹配的服务器。')
              : groups.map(groupBlock),
        pensGroup,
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

    // ===== MSP：核心（接入映射 + 当前状态）与网络控制台（原独立 MSP 页）=====
    const MSP_DELIVER_OPTIONS = [
      { value: 'context', label: '静默（不唤醒）' },
      { value: 'step', label: '插下一段（唤醒）' },
      { value: 'turn', label: '开新回合（唤醒）' },
    ];
    const MSP_NOTIFY_ITEMS = [
      { key: 'approval', label: '有操作等我确认', hint: '' },
      { key: 'question', label: '模型在问我问题', hint: '' },
      { key: 'turnEnd', label: '任务完成', hint: '仅长任务（≥20s）' },
    ];
    const mspDeliverLabel = (value) => MSP_DELIVER_OPTIONS.find((item) => item.value === value)?.label ?? '静默（不唤醒）';

    function MspErrorCard({ error, onReload }) {
      return h('div', { className: 'dcon-card' },
        h('div', { className: 'dcon-warnbox', role: 'alert' },
          h('strong', null, '读取 MSP 状态失败'),
          h('div', null, error),
          h('div', null, '如果 dsh-msp 宿主插件没有加载，或宿主还没重启，这里就读不到 /msp/state。')),
        h('div', { className: 'dcon-actions' },
          h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: onReload }, '重试')));
    }

    function MspGraph({ graph, selfId }) {
      const W = 660;
      const H = 330;
      const cx = W / 2;
      const cy = H / 2 - 6;
      const R = 118;
      const nodes = Array.isArray(graph?.nodes) ? graph.nodes : [];
      const edges = Array.isArray(graph?.edges) ? graph.edges : [];
      const self = nodes.find((node) => node.role === 'self') ?? { id: selfId ?? 'dsh-msp', tools: [] };
      const others = nodes.filter((node) => node.role !== 'self');
      const positions = new Map([[self.id, { x: cx, y: cy }]]);
      const count = Math.max(others.length, 1);
      others.forEach((node, index) => {
        const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
        positions.set(node.id, { x: cx + Math.cos(angle) * R, y: cy + Math.sin(angle) * R });
      });
      const totalTools = others.reduce((sum, node) => sum + (Array.isArray(node.tools) ? node.tools.length : 0), 0);
      const edgeKinds = [
        { kind: 'observed', label: '实测（我们的连接）' },
        { kind: 'reported', label: '对端自报' },
        { kind: 'inferred', label: '推断' },
      ];
      const edgeSvg = ['inferred', 'reported', 'observed'].flatMap((kind) =>
        edges.filter((edge) => edge.kind === kind).map((edge, index) => {
          const from = positions.get(edge.from);
          const to = positions.get(edge.to);
          if (!from || !to) return null;
          const label = edgeKinds.find((item) => item.kind === kind)?.label ?? '';
          return h('line', {
            key: `edge-${kind}-${index}`,
            className: 'dcon-msp-edge ' + kind,
            x1: from.x, y1: from.y, x2: to.x, y2: to.y,
          }, h('title', null, `${edge.from} ↔ ${edge.to}\n${edge.evidence ?? label}`));
        }));
      const nodeSvg = others.map((node) => {
        const pos = positions.get(node.id);
        const tools = Array.isArray(node.tools) ? node.tools.length : 0;
        const isAgent = node.agent === true;
        const radius = 9 + Math.min(tools, 8) * 1.5;
        const nodeClass = ['dcon-msp-node', node.connected ? 'online' : 'offline', isAgent ? 'a2a' : ''].filter(Boolean).join(' ');
        const labelClass = 'dcon-msp-graph-node-label'
          + (isAgent ? ' dcon-msp-graph-node-a2a-label' : '')
          + (node.connected ? '' : ' offline');
        return h('g', { key: 'node-' + node.id },
          h('circle', { className: nodeClass, cx: pos.x, cy: pos.y, r: radius }),
          h('text', { className: 'dcon-msp-graph-node-count', x: pos.x, y: pos.y + 3.5, textAnchor: 'middle' }, String(tools)),
          isAgent ? h('text', { className: 'dcon-msp-graph-a2a', x: pos.x, y: pos.y - radius - 6, textAnchor: 'middle' }, 'A2A') : null,
          h('text', { className: labelClass, x: pos.x, y: pos.y + radius + 13, textAnchor: 'middle' }, node.id));
      });
      const legendSvg = edgeKinds.map((entry, index) => {
        const y = H - 16 - (2 - index) * 15;
        return h('g', { key: 'legend-' + entry.kind },
          h('line', { className: 'dcon-msp-edge ' + entry.kind, x1: 8, y1: y, x2: 30, y2: y }),
          h('text', { className: 'dcon-msp-graph-legend', x: 36, y: y + 3.5 }, entry.label));
      });
      return h('svg', {
        className: 'dcon-msp-graph', viewBox: `0 0 ${W} ${H}`, role: 'img',
        'aria-label': 'MSP 节点与工具关系图',
      },
        edgeSvg,
        h('circle', { key: 'self-halo', className: 'dcon-msp-graph-self-halo', cx, cy, r: 27 }),
        h('circle', { key: 'self', className: 'dcon-msp-graph-self', cx, cy, r: 17 }),
        h('text', { key: 'self-dsh', className: 'dcon-msp-graph-self-text', x: cx, y: cy + 4, textAnchor: 'middle' }, 'DSH'),
        h('text', { key: 'self-id', className: 'dcon-msp-graph-self-label', x: cx, y: cy + 42, textAnchor: 'middle' }, self.id),
        nodeSvg,
        h('text', { key: 'caption', className: 'dcon-msp-graph-caption', x: 8, y: 16 },
          `${others.filter((node) => node.connected).length}/${others.length} 节点在线 · ${totalTools} 个工具 · 边 实测${graph?.stats?.observed ?? 0} / 自报${graph?.stats?.reported ?? 0} / 推断${graph?.stats?.inferred ?? 0}`),
        legendSvg);
    }

    function MspCoreNodeCard({ peer }) {
      const tools = Array.isArray(peer.tools) ? peer.tools : [];
      const a2a = Array.isArray(peer.a2aSkills) ? peer.a2aSkills : [];
      return h('div', { className: 'dcon-item' },
        h('div', { className: 'dcon-item-main' },
          h('div', { className: 'dcon-item-title' },
            peer.nodeId,
            h(StatusDot, { tone: peer.connected ? 'ok' : 'warn' }, peer.connected ? '在线' : '离线'),
            peer.agent ? h('span', { className: 'dcon-badge info' }, `A2A ×${a2a.length}`) : null),
          h('div', { className: 'dcon-meta' },
            h('span', null, '端点 ', h('code', { className: 'dcon-code' }, mspEndpointText(peer.endpoint))),
            h('span', null, `工具 ${tools.length}`)),
          tools.length === 0 && a2a.length === 0
            ? h('div', { className: 'dcon-hint' }, '这个节点没有宣告工具或技能')
            : null,
          tools.length > 0 ? h('div', { className: 'dcon-msp-tool-list' },
            tools.map((tool) => h('div', { key: tool.dshName, className: 'dcon-tool-row' },
              h('div', { className: 'dcon-tool-main' },
                h('div', { className: 'dcon-tool-name' },
                  tool.dshName,
                  tool.mspName ? h('span', { className: 'dcon-tag' }, tool.mspName) : null),
                tool.description ? h('p', { className: 'dcon-tool-desc' }, tool.description) : null)))) : null,
          a2a.length > 0 ? h('div', { className: 'dcon-meta' },
            h('span', null, 'A2A'),
            a2a.map((skill) => h('span', { key: skill, className: 'dcon-badge info' }, 'a2a:' + skill))) : null));
    }

    function MspCoreView({ state, error, onReload }) {
      if (state === null) {
        return h('div', { className: 'dcon-inner' },
          error
            ? h(MspErrorCard, { error, onReload })
            : h('div', { className: 'dcon-empty' }, '正在读取 MSP 状态…'));
      }
      const peers = mspPeersOf(state);
      const discovered = Array.isArray(state.discovered) ? state.discovered : [];
      const agents = mspAgentsOf(state);
      const pending = Array.isArray(state.pendingInputs) ? state.pendingInputs : [];
      const online = peers.filter((peer) => peer.connected).length;
      const totalTools = mspToolCountOf(state);
      const totalA2a = peers.reduce((sum, peer) => sum + (Array.isArray(peer.a2aSkills) ? peer.a2aSkills.length : 0), 0);
      const liveIds = new Set(peers.map((peer) => peer.nodeId));
      const discoveredOnly = discovered.filter((item) => !liveIds.has(item.nodeId));
      const signals = state.signals ?? {};
      const longTasks = state.longTasks ?? {};
      const calls = Array.isArray(state.calls) ? state.calls : [];
      const registrationErrors = Array.isArray(state.registrationErrors) ? state.registrationErrors : [];
      const policy = state.policy ?? {};
      const include = Array.isArray(policy.include) ? policy.include : [];
      const exclude = Array.isArray(policy.exclude) ? policy.exclude : [];
      const policyParts = [];
      if (include.length > 0) policyParts.push('仅允许 ' + include.join('、'));
      if (exclude.length > 0) policyParts.push('排除 ' + exclude.join('、'));
      const policyText = (policyParts.length > 0 ? policyParts.join('；') : '全部允许')
        + (policy.maxPeers !== undefined ? ` · 最多 ${policy.maxPeers} 个节点` : '');
      const ruleCount = Array.isArray(state.signalConfig?.rules) ? state.signalConfig.rules.length : (signals.rules ?? 0);
      const signalText = `${signals.inbound ? '开' : '关'} · ${ruleCount} 条规则 · 收 ${signals.received ?? 0} / 投 ${signals.injected ?? 0} / 丢 ${signals.dropped ?? 0}`;
      const longTaskText = `${longTasks.waiting ?? 0} 等待 / ${longTasks.watching ?? 0} 监听`;
      const lastCall = calls.length > 0 ? calls[calls.length - 1] : null;
      const callsText = calls.length === 0 ? '暂无调用' : `${calls.length} 次` + (lastCall ? `；最近 ${lastCall.dshName} ${lastCall.ok ? '成功' : '失败'}` : '');
      const notify = state.notify ?? {};
      const overallTone = error ? 'bad' : peers.length === 0 ? (discovered.length > 0 ? 'warn' : 'muted') : online === peers.length ? 'ok' : 'warn';
      const overallText = error ? '刷新失败'
        : peers.length === 0 ? (discovered.length > 0 ? '有发现，未连接' : '未接入节点')
        : online === peers.length ? '全部在线' : '部分离线';
      return h('div', { className: 'dcon-inner' },
        error ? h('div', { className: 'dcon-warnbox', role: 'alert' }, `MSP 状态刷新失败：${error}`) : null,
        h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' },
            h('h4', null, 'MSP 接入了什么', h('span', { className: 'dcon-badge info' }, '接入与映射')),
            h('div', { className: 'dcon-item-actions' },
              h(StatusDot, { tone: online > 0 ? 'ok' : 'muted' }, `${online}/${peers.length} 节点在线`),
              h('button', { type: 'button', className: 'dcon-btn dcon-btn2', onClick: onReload }, '刷新'))),
          h('p', null, 'MSP 节点宣告的工具与 A2A 技能，会被 dsh-msp 投影成本机可调用的外部能力；下面列出当前节点及其映射。'),
          h('div', { className: 'dcon-meta' },
            h('span', null, `工具 ${totalTools} 个`),
            h('span', null, `A2A 技能 ${totalA2a} 个`),
            h('span', null, `A2A agent ${agents.length} 个`),
            h('span', null, `发现 ${discovered.length} 个声明`)),
          peers.length === 0
            ? h('div', { className: 'dcon-empty' }, discovered.length > 0
              ? `发现目录里有 ${discovered.length} 个节点声明，但当前没有已连接的节点。`
              : 'MSP 当前没有接入任何节点。节点连上后，它们宣告的工具与 A2A 技能会出现在这里。')
            : h('div', { className: 'dcon-list' }, peers.map((peer) => h(MspCoreNodeCard, {
              key: peer.key ?? peer.nodeId, peer,
            }))),
          agents.length > 0 ? h('div', null,
            h('div', { className: 'dcon-meta' },
              h('span', null, '可委托的 A2A agent'),
              h('span', null, `${agents.length} 个`)),
            h('div', { className: 'dcon-list' }, agents.map((agent) => h('div', {
              key: (agent.source ?? 'a2a') + ':' + (agent.nodeId ?? agent.key), className: 'dcon-item',
            },
              h('div', { className: 'dcon-item-main' },
                h('div', { className: 'dcon-item-title' },
                  agent.nodeId ?? agent.key,
                  h('span', { className: 'dcon-badge info' }, agent.source === 'http' ? '外部 A2A' : 'MSP A2A'),
                  h(StatusDot, { tone: agent.connected ? 'ok' : 'warn' }, agent.connected ? '可用' : '不可用')),
                Array.isArray(agent.skills) && agent.skills.length > 0
                  ? h('div', { className: 'dcon-meta' }, agent.skills.map((skill) => h('span', {
                    key: skill.id ?? skill.name, className: 'dcon-badge',
                  }, skill.name || skill.id || '技能')))
                  : h('div', { className: 'dcon-hint' }, '这个 agent 当前没有可委托的技能'),
                agent.error ? h('div', { className: 'dcon-hint' }, `上次错误：${agent.error}`) : null))))) : null,
          discoveredOnly.length > 0 ? h('div', { className: 'dcon-meta' },
            h('span', null, '发现目录（未连接）'),
            discoveredOnly.map((item) => h('span', { key: item.nodeId, className: 'dcon-tag' }, item.nodeId))) : null),
        h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' },
            h('h4', null, 'MSP 当前状态', h('span', { className: 'dcon-badge info' }, '状态')),
            h(StatusDot, { tone: overallTone }, overallText)),
          h('div', { className: 'dcon-kv' }, h('span', null, '本机节点'), h('code', { className: 'dcon-code' }, state.selfId ?? '—')),
          h('div', { className: 'dcon-kv' }, h('span', null, '发现目录'), h('code', { className: 'dcon-code' }, state.nodesDir ?? '—')),
          h('div', { className: 'dcon-kv' }, h('span', null, '已运行'), h('span', null, state.startedAt ? mspUptimeText(state.startedAt) : '—')),
          h('div', { className: 'dcon-kv' }, h('span', null, '节点策略'), h('span', null, policyText)),
          h('div', { className: 'dcon-kv' }, h('span', null, '待处理输入'), h('span', null, `${pending.length} 项`)),
          h('div', { className: 'dcon-kv' }, h('span', null, '长任务'), h('span', null, longTaskText)),
          h('div', { className: 'dcon-kv' }, h('span', null, '信号路由'), h('span', null, signalText)),
          h('div', { className: 'dcon-kv' }, h('span', null, '通知'), h('span', null, `审批${notify.approval ? '开' : '关'} · 提问${notify.question ? '开' : '关'} · 完成${notify.turnEnd ? '开' : '关'}`)),
          h('div', { className: 'dcon-kv' }, h('span', null, '最近调用'), h('span', null, callsText)),
          h('div', { className: 'dcon-kv' }, h('span', null, '注册错误'), h('span', null, registrationErrors.length === 0 ? '无' : `${registrationErrors.length} 条`)),
          registrationErrors.length > 0
            ? h('p', { className: 'dcon-warnbox', role: 'alert' }, registrationErrors.slice(-3).map((item) => typeof item === 'string' ? item : JSON.stringify(item)).join('；'))
            : null,
          state.lastNotify ? h('div', { className: 'dcon-meta' }, `最近通知：${state.lastNotify.title ?? state.lastNotify.kind ?? '—'}`, state.lastNotify.reason ? `（${state.lastNotify.reason}）` : null) : null));
    }

    function MspPendingCard({ item, busy, onAnswer }) {
      const [text, setText] = useState('');
      const isConfirm = item.kind === 'confirmation';
      return h('div', { className: 'dcon-item' },
        h('div', { className: 'dcon-item-title' },
          item.agent,
          h('span', { className: 'dcon-badge info' }, item.kind),
          h('code', { className: 'dcon-code' }, String(item.taskId ?? '').slice(0, 16))),
        h('div', { className: 'dcon-item-desc' }, item.summary || '（无摘要）'),
        isConfirm
          ? h('div', { className: 'dcon-actions' },
            h('button', { type: 'button', className: 'dcon-btn', disabled: busy, onClick: () => onAnswer(item, { approved: true }) }, '确认'),
            h('button', { type: 'button', className: 'dcon-btn dcon-btn2', disabled: busy, onClick: () => onAnswer(item, { approved: false }) }, '取消'))
          : h('div', { className: 'dcon-msp-pending-form' },
            h('input', {
              className: 'dcon-input', value: text, placeholder: '输入回答',
              onChange: (event) => setText(event.target.value),
            }),
            h('button', {
              type: 'button', className: 'dcon-btn', disabled: busy || !text.trim(),
              onClick: () => onAnswer(item, { answer: text }),
            }, '发送')));
    }

    function MspPeerRow({ peer, disabled, busy, onToggleNode }) {
      const tools = Array.isArray(peer.tools) ? peer.tools : [];
      const a2a = Array.isArray(peer.a2aSkills) ? peer.a2aSkills : [];
      const enabled = !disabled;
      return h('div', { className: 'dcon-item' },
        h('div', { className: 'dcon-item-top' },
          h('div', { className: 'dcon-item-main' },
            h('div', { className: 'dcon-item-title' },
              h(StatusDot, { tone: peer.connected ? 'ok' : 'warn' }, peer.connected ? '在线' : '离线'),
              peer.nodeId,
              peer.agent ? h('span', { className: 'dcon-badge info', title: 'A2A agent：可委托任务' }, `A2A ×${a2a.length}`) : null),
            h('div', { className: 'dcon-meta' },
              h('span', null, '端点 ', h('code', { className: 'dcon-code' }, mspEndpointText(peer.endpoint)))),
            tools.length === 0 && a2a.length === 0
              ? h('div', { className: 'dcon-hint' }, '这个节点没有宣告工具或技能')
              : h('div', { className: 'dcon-meta' },
                tools.map((tool) => h('span', {
                  key: tool.dshName,
                  className: 'dcon-badge',
                  title: tool.description || tool.dshName,
                }, tool.mspName + (tool.params?.length ? `(${tool.params.join(', ')})` : ''))),
                a2a.map((skill) => h('span', {
                  key: 'a2a-' + skill, className: 'dcon-badge info', title: 'A2A 技能（委托目标用）',
                }, 'a2a:' + skill)))),
          h('div', { className: 'dcon-msp-node-actions' },
            h('label', { className: 'dcon-switch', title: '关闭后断开该节点、并摘掉它的工具' },
              h('input', {
                type: 'checkbox', checked: enabled, disabled: busy === peer.nodeId,
                onChange: () => onToggleNode(peer.nodeId, !enabled),
              }),
              enabled ? '已启用' : '已禁用'))));
    }

    function MspDisabledRow({ item, busy, onToggleNode }) {
      return h('div', { className: 'dcon-item' },
        h('div', { className: 'dcon-item-top' },
          h('div', { className: 'dcon-item-main' },
            h('div', { className: 'dcon-item-title' }, h(StatusDot, { tone: 'muted' }, '已禁用'), item.nodeId),
            h('div', { className: 'dcon-meta' },
              h('span', null, '端点 ', h('code', { className: 'dcon-code' }, item.host && item.port ? `${item.host}:${item.port}` : '端点未知'))),
            h('div', { className: 'dcon-hint' }, '已关闭：连接断开、工具已摘除。点右侧开关重新启用。')),
          h('div', { className: 'dcon-msp-node-actions' },
            h('label', { className: 'dcon-switch', title: '重新启用：恢复连接、挂回它的工具' },
              h('input', {
                type: 'checkbox', checked: false, disabled: busy === item.nodeId,
                onChange: () => onToggleNode(item.nodeId, true),
              }),
              '已禁用'))));
    }

    function MspSignalRulesCore({ config, stats, observed, sessionOptions, currentId, busy, error, onSave }) {
      const [match, setMatch] = useState('');
      const [session, setSession] = useState('');
      const [throttle, setThrottle] = useState('2000');
      const [deliver, setDeliver] = useState('context');
      const rules = Array.isArray(config?.rules) ? config.rules : [];
      const signalsSeen = Array.isArray(observed) ? observed : [];
      const canAdd = match.trim().length > 0 && session.trim().length > 0;
      const labelOf = (id) => sessionOptions.find((option) => option.id === id)?.label || id;
      const add = () => {
        if (!canAdd) return;
        onSave({
          ...config,
          rules: [...rules, {
            match: match.trim(),
            session: session.trim(),
            deliver,
            throttleMs: Number(throttle) > 0 ? Number(throttle) : 2000,
          }],
        });
        setMatch('');
      };
      const remove = (index) => {
        onSave({ ...config, rules: rules.filter((_, current) => current !== index) });
      };
      return h('div', { className: 'dcon-card' },
        h('div', { className: 'dcon-card-head' },
          h('h4', null, '信号路由（进对话）', h('span', { className: 'dcon-badge info' }, 'inbound')),
          h('label', { className: 'dcon-switch', title: '关闭后所有规则都不生效' },
            h('input', {
              type: 'checkbox', checked: Boolean(config?.inbound), disabled: busy === 'signals',
              onChange: () => onSave({ ...config, inbound: !config?.inbound }),
            }),
            config?.inbound ? '开' : '关')),
        stats ? h('div', { className: 'dcon-meta' },
          `收 ${stats.received ?? 0} · 投 ${stats.injected ?? 0} · 丢 ${stats.dropped ?? 0}`) : null,
        stats?.lastDrop ? h('p', { className: 'dcon-hint' }, `最近丢弃：${stats.lastDrop}`) : null,
        error ? h('p', { className: 'dcon-warnbox', role: 'alert' }, error) : null,
        rules.length === 0
          ? h('div', { className: 'dcon-empty' }, '还没有规则。信号不会进对话。')
          : h('div', { className: 'dcon-list' }, rules.map((rule, index) => h('div', {
            key: `${rule.match}|${index}`, className: 'dcon-item',
          },
            h('div', { className: 'dcon-item-top' },
              h('div', { className: 'dcon-item-main' },
                h('div', { className: 'dcon-item-title' },
                  h('code', { className: 'dcon-code' }, rule.match),
                  '→',
                  h('span', { className: 'dcon-badge info', title: rule.session }, labelOf(rule.session)),
                  h('span', { className: 'dcon-badge' }, mspDeliverLabel(rule.deliver)),
                  h('span', { className: 'dcon-hint' }, `每 ${Math.round((rule.throttleMs ?? 2000) / 1000)}s 最多 1 条`)),
                h('div', { className: 'dcon-item-desc' },
                  (rule.deliver ?? 'context') === 'context'
                    ? '静默投递：排到下一次交互，不额外消耗 token'
                    : '唤醒型投递：会触发模型处理')),
              h('button', {
                type: 'button', className: 'dcon-btn dcon-btn2', disabled: busy === 'signals',
                onClick: () => remove(index),
              }, '删除'))))),
        h('div', { className: 'dcon-msp-form' },
          h('input', {
            className: 'dcon-input dcon-msp-input-path', value: match, list: 'dcon-msp-signal-paths',
            onChange: (event) => setMatch(event.target.value), placeholder: 'sensor.soil.**',
            title: '信号路径通配：* 恰好一段，** 零到多段',
          }),
          h('datalist', { id: 'dcon-msp-signal-paths' }, signalsSeen.slice(0, 40).map((item) => h('option', { key: item.path, value: item.path }))),
          h('input', {
            className: 'dcon-input dcon-msp-input-session', value: session, list: 'dcon-msp-signal-sessions',
            onChange: (event) => setSession(event.target.value),
            placeholder: '目标会话（可搜标题）',
            title: sessionOptions.length > 0 ? '输入会话标题或 id；下拉里是全部会话，当前会话带「当前」前缀' : '输入会话 id',
          }),
          h('datalist', { id: 'dcon-msp-signal-sessions' }, sessionOptions.map((option) => h('option', {
            key: option.id, value: option.id, label: option.current ? `当前 · ${option.label}` : option.label,
          }))),
          currentId ? h('button', {
            type: 'button', className: 'dcon-btn dcon-btn2', title: currentId, onClick: () => setSession(currentId),
          }, '用当前会话') : null,
          h('select', {
            className: 'dcon-select', value: deliver, onChange: (event) => setDeliver(event.target.value),
            title: '静默：排到下一次交互；插下一段 / 开新回合：会唤醒模型',
          }, MSP_DELIVER_OPTIONS.map((option) => h('option', { key: option.value, value: option.value }, option.label))),
          h('input', {
            className: 'dcon-input dcon-msp-input-throttle', value: throttle,
            onChange: (event) => setThrottle(event.target.value), placeholder: '2000',
            title: '同一规则的最小投递间隔（毫秒）',
          }),
          h('button', { type: 'button', className: 'dcon-btn', disabled: !canAdd || busy === 'signals', onClick: add }, '添加')),
        h('p', { className: 'dcon-hint' }, '静默投递会作为一行上下文排进目标会话，等下一次交互才带上；选唤醒型则立即触发模型处理。'),
        signalsSeen.length > 0 ? h('div', null,
          h('p', { className: 'dcon-hint' }, '最近见过的信号（点一下填入匹配）'),
          h('div', { className: 'dcon-msp-observed' }, signalsSeen.slice(0, 12).map((item) => h('button', {
            key: item.path, type: 'button', className: 'dcon-chip',
            title: `${item.node} · ${item.count} 次 · 键: ${(item.keys ?? []).join(', ') || '-'}`,
            onClick: () => setMatch(item.path),
          }, item.path)))) : null);
    }

    function MspSignalRulesWithTitles(props) {
      const state = (props.useSessions((snapshot) => snapshot) ?? {});
      const rows = state.byId ?? {};
      const ids = Array.isArray(state.ids) ? state.ids : [];
      const sessionOptions = ids.map((id) => ({
        id,
        label: rows[id]?.displayTitle || id,
        current: id === state.current,
      }));
      return h(MspSignalRulesCore, {
        ...props,
        sessionOptions: sessionOptions.length > 0 ? sessionOptions : props.sessions.map((id) => ({ id, label: id })),
        currentId: state.current ?? props.currentId,
      });
    }

    function MspSignalRules(props) {
      return props.useSessions
        ? h(MspSignalRulesWithTitles, props)
        : h(MspSignalRulesCore, {
          ...props,
          sessionOptions: props.sessions.map((id) => ({ id, label: id })),
        });
    }

    function MspNetworkView({
      state, error, busy, signalError, onReload, onToggleNode, onSaveSignals, onToggleNotify, onAnswer, useSessions,
    }) {
      if (state === null) {
        return h('div', { className: 'dcon-inner' },
          error
            ? h(MspErrorCard, { error, onReload })
            : h('div', { className: 'dcon-empty' }, '正在读取 MSP 网络状态…'));
      }
      const peers = Array.isArray(state.peers) ? state.peers : [];
      const calls = Array.isArray(state.calls) ? state.calls : [];
      const discovered = Array.isArray(state.discovered) ? state.discovered : [];
      const disabledNodes = new Set((state.policy && state.policy.exclude) || []);
      const liveIds = new Set(peers.map((peer) => peer.nodeId));
      const disabledOnly = discovered.filter((item) => item.nodeId !== state.selfId && disabledNodes.has(item.nodeId) && !liveIds.has(item.nodeId));
      const connectedCount = peers.filter((peer) => peer.connected).length;
      const totalTools = mspToolCountOf(state);
      const agentCount = peers.filter((peer) => peer.agent === true).length;
      const pending = Array.isArray(state.pendingInputs) ? state.pendingInputs : [];
      return h('div', { className: 'dcon-inner' },
        error ? h('div', { className: 'dcon-warnbox', role: 'alert' }, `MSP 状态刷新失败：${error}`) : null,
        h('div', { className: 'dcon-infobox' },
          `MSP 网络：${connectedCount}/${peers.length} 节点在线`
          + (disabledOnly.length ? ` · ${disabledOnly.length} 个已禁用` : '')
          + ` · ${totalTools} 个工具 · ${agentCount} 个 agent · `,
          h('code', { className: 'dcon-code' }, state.nodesDir || '未设置发现目录')),
        pending.length > 0 ? h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' },
            h('h4', null, '待处理输入', h('span', { className: 'dcon-badge warn' }, String(pending.length)))),
          h('div', { className: 'dcon-list' }, pending.map((item) => h(MspPendingCard, {
            key: item.taskId, item, busy: busy === item.taskId, onAnswer,
          })))) : null,
        h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' }, h('h4', null, '节点 / 工具关系')),
          h(MspGraph, { graph: state.graph, selfId: state.selfId }),
          h('p', { className: 'dcon-hint' },
            '实线 = 我们自己的连接；绿线 = 对端自报；虚线 = 推断（同目录且都连上我们）。协议里没有「谁的邻居是谁」的查询，所以节点之间的边只能靠自报或推断。')),
        h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' }, h('h4', null, '权限与工具')),
          peers.length === 0 && disabledOnly.length === 0
            ? h('div', { className: 'dcon-empty' }, '当前没有连上任何节点。')
            : h('div', { className: 'dcon-list' },
              peers.map((peer) => h(MspPeerRow, {
                key: peer.key ?? peer.nodeId, peer, disabled: disabledNodes.has(peer.nodeId), busy, onToggleNode,
              })),
              disabledOnly.map((item) => h(MspDisabledRow, { key: 'off-' + item.nodeId, item, busy, onToggleNode })))),
        h(MspSignalRules, {
          config: state.signalConfig ?? { inbound: false, rules: [] },
          stats: state.signals,
          observed: Array.isArray(state.observedSignals) ? state.observedSignals : [],
          sessions: Array.isArray(state.sessions) ? state.sessions : [],
          busy,
          error: signalError,
          onSave: onSaveSignals,
          useSessions: typeof useSessions === 'function' ? useSessions : undefined,
        }),
        h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' }, h('h4', null, '通知（有事弹到灵动岛）')),
          MSP_NOTIFY_ITEMS.map((item) => {
            const on = (state.notify || {})[item.key] === true;
            return h('div', { key: item.key, className: 'dcon-kv' },
              h('span', null, item.label + (item.hint ? ' · ' + item.hint : '')),
              h('label', { className: 'dcon-switch' },
                h('input', {
                  type: 'checkbox', checked: on, disabled: busy === `notify:${item.key}`,
                  onChange: () => onToggleNotify(item.key, !on),
                }),
                on ? '开' : '关'));
          }),
          h('p', { className: 'dcon-hint' }, '选择保存到 ~/.dsh/dsh-msp/notify.json，重启后保持。')),
        h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' },
            h('h4', null, '最近调用'),
            h('span', { className: 'dcon-count' }, `${calls.length} 条`)),
          calls.length === 0
            ? h('div', { className: 'dcon-empty' }, '还没有调用记录。')
            : h('div', null,
              calls.slice().reverse().map((call, index) => h('div', { key: `${call.at}-${index}`, className: 'dcon-msp-call' },
                h('span', { className: 'dcon-code' }, new Date(call.at).toLocaleTimeString()),
                h('span', { className: 'dcon-badge' }, call.nodeId),
                h('span', { className: 'dcon-code' }, call.dshName),
                h('span', { className: call.ok ? 'dcon-ok' : 'dcon-badge bad' }, call.ok ? `${call.ms}ms` : (call.error || '失败')))))),
        h('div', { className: 'dcon-card' },
          h('div', { className: 'dcon-card-head' },
            h('h4', null, '发现目录'),
            h('span', { className: 'dcon-count' }, `${discovered.length} 个声明`)),
          discovered.length === 0
            ? h('span', { className: 'dcon-hint' }, '（空）')
            : h('div', { className: 'dcon-meta' }, discovered.map((item) => h('span', { key: item.nodeId, className: 'dcon-tag' },
              item.nodeId, h('span', { className: 'dcon-hint' }, ` ${item.ageSeconds}s`))))));
    }

    function ConnectorsPanel(props) {
      const [tab, setTab] = useState('overview');
      const [query, setQuery] = useState('');
      const [filter, setFilter] = useState('all');
      const [toast, setToast] = useState('');
      const useSessions = props?.useSessions;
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
      // PENS 快照由面板统一持有：页签徽标、状态点和 PENS 页共用同一份，避免各拉一遍。
      const [pensSnap, setPensSnap] = useState(null);
      const [pensLoading, setPensLoading] = useState(true);
      const refreshPens = async () => {
        setPensLoading(true);
        const next = await fetchPensSnapshot();
        setPensSnap(next);
        setPensLoading(false);
        return next;
      };
      useEffect(() => {
        let alive = true;
        fetchPensSnapshot().then((next) => {
          if (!alive) return;
          setPensSnap(next);
          setPensLoading(false);
        });
        return () => { alive = false; };
      }, []);
      const [msp, setMsp] = useState(null);
      const [mspError, setMspError] = useState('');
      const [mspBusy, setMspBusy] = useState(null);
      const [mspSignalError, setMspSignalError] = useState('');
      const refreshMsp = async () => {
        try {
          const reply = await window.fetch('/msp/state', { headers: { accept: 'application/json' }, cache: 'no-store' });
          if (!reply.ok) throw new Error('HTTP ' + reply.status);
          const result = await reply.json();
          if (result?.ok === false) throw new Error(result.error || '读取 MSP 状态失败');
          setMsp(result);
          setMspError('');
        } catch (error) {
          setMspError(String(error?.message ?? error));
        }
      };
      useEffect(() => {
        void refreshMsp();
        const timer = setInterval(() => { void refreshMsp(); }, 3000);
        return () => clearInterval(timer);
      }, []);
      const mspPost = async (path, body) => {
        const reply = await window.fetch(path, {
          method: 'POST',
          cache: 'no-store',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        });
        let result = null;
        try {
          result = await reply.json();
        } catch {
          /* 不合法 JSON 或空响应统一转成人话错误 */
        }
        if (!reply.ok || result?.ok === false) {
          const rejected = Array.isArray(result?.rejected) && result.rejected.length > 0 ? '：' + result.rejected.join('；') : '';
          throw new Error((result?.error ?? ('HTTP ' + reply.status)) + rejected);
        }
        return result;
      };
      const updateMsp = (result) => {
        if (result?.ok === true) setMsp((prev) => (prev ? { ...prev, ...result } : result));
      };
      const toggleNode = async (nodeId, enabled) => {
        setMspBusy(nodeId);
        try {
          updateMsp(await mspPost('/msp/node', { nodeId, enabled }));
          setMspError('');
        } catch (error) {
          setMspError(String(error?.message ?? error));
        } finally {
          setMspBusy(null);
        }
      };
      const toggleNotify = async (key, enabled) => {
        setMspBusy('notify:' + key);
        try {
          updateMsp(await mspPost('/msp/notify', { key, enabled }));
          setMspError('');
        } catch (error) {
          setMspError(String(error?.message ?? error));
        } finally {
          setMspBusy(null);
        }
      };
      const saveSignals = async (next) => {
        setMspBusy('signals');
        setMspSignalError('');
        try {
          updateMsp(await mspPost('/msp/signals', next));
        } catch (error) {
          setMspSignalError(String(error?.message ?? error));
        } finally {
          setMspBusy(null);
        }
      };
      const answerPending = async (item, payload) => {
        setMspBusy(item.taskId);
        try {
          updateMsp(await mspPost('/msp/a2a/answer', {
            agent: item.agent,
            taskId: item.taskId,
            requestId: item.requestId,
            kind: item.kind,
            ...payload,
          }));
          setMspError('');
          await refreshMsp();
        } catch (error) {
          setMspError(String(error?.message ?? error));
        } finally {
          setMspBusy(null);
        }
      };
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
      // MCP 标签始终在：没接入时页内给空态，不把入口藏起来。
      const visibleTab = tab;

      const notify = (msg) => setToast(msg);

      const peers = mspPeersOf(msp);
      const onlinePeers = peers.filter((peer) => peer.connected).length;
      const mappedTools = mspToolCountOf(msp);
      const visibleSkills = (skillState?.skills ?? []).filter(isVisibleSkill);
      const enabledSkills = visibleSkills.filter((skill) => skill.modelInvocable).length;
      const pensAbilityCount = Array.isArray(pensSnap?.abilities) ? pensSnap.abilities.length : 0;
      const pensSkillCount = Array.isArray(pensSnap?.skills) ? pensSnap.skills.length : 0;
      const counts = useMemo(() => ({
        mspcore: mappedTools,
        skills: visibleSkills.length,
        mcp: mcpStats?.total ?? 0,
        msp: peers.length,
        pens: pensAbilityCount,
      }), [mappedTools, visibleSkills.length, mcpStats, peers.length, pensAbilityCount]);
      const headerDots = [
        {
          key: 'mspcore',
          tone: msp ? (peers.length === 0 ? 'muted' : onlinePeers > 0 ? 'ok' : 'warn') : mspError ? 'bad' : 'muted',
          text: msp ? `MSP ${onlinePeers}/${peers.length} 节点` : mspError ? 'MSP 读取失败' : 'MSP 读取中',
        },
        {
          key: 'skills',
          tone: visibleSkills.length === 0 ? 'muted' : enabledSkills > 0 ? 'ok' : 'warn',
          text: `DIVA 技能 ${enabledSkills}/${visibleSkills.length}`,
        },
        {
          key: 'mcp',
          tone: (mcpStats?.total ?? 0) === 0 ? 'muted' : (mcpStats?.enabled ?? 0) > 0 ? 'ok' : 'warn',
          text: `DIVA MCP ${mcpStats?.enabled ?? 0}/${mcpStats?.total ?? 0}`,
        },
        {
          key: 'pens',
          tone: pensSnap ? (pensSnap.online ? (pensAbilityCount > 0 ? 'ok' : 'muted') : 'warn') : 'muted',
          text: pensSnap ? (pensSnap.online ? `PENS ${pensAbilityCount} 能力 · ${pensSkillCount} 技能` : 'PENS 离线') : 'PENS 读取中',
        },
      ];

      const onTabKeyDown = (event, index) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const nextIndex = event.key === 'ArrowRight'
          ? (index + 1) % TABS.length
          : (index - 1 + TABS.length) % TABS.length;
        setTab(TABS[nextIndex][0]);
      };

      return h('div', { className: 'dcon-panel' },
        h('div', { className: 'dcon-app' },
          h('div', { className: 'dcon-head' },
            h('div', { className: 'dcon-head-row' },
              h('div', { className: 'dcon-head-main' },
                h('p', { className: 'dcon-kicker' }, t('kicker')),
                h('h3', { className: 'dcon-title' },
                  t('title'),
                  h('span', { className: 'dcon-badge' }, `v${PLUGIN_VERSION}`),
                  h('span', { className: 'dcon-badge info' }, '配置与运行态')),
                h('p', { className: 'dcon-sub' }, t('sub'))),
              // 状态条靠右下：挤在标题里会被压成 16px 宽的胶囊、文字溢出裁掉。
              h('div', { className: 'dcon-dots' },
                headerDots.map((dot) => {
                  return h(StatusDot, {
                    key: dot.key,
                    tone: dot.tone,
                  }, dot.text)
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
              id === 'overview' ? null : h('span', { className: 'dcon-tab-count' }, String(counts[id] ?? 0))))),
          h('div', { className: 'dcon-body', role: 'tabpanel', 'aria-labelledby': `dcon-tab-${visibleTab}` },
            visibleTab === 'mspcore'
              ? h(MspCoreView, { state: msp, error: mspError, onReload: refreshMsp })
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
              ? h(McpPage, { onStats: setMcpStats, pensSnapshot: pensSnap })
              : visibleTab === 'msp'
              ? h(MspNetworkView, {
                state: msp,
                error: mspError,
                busy: mspBusy,
                signalError: mspSignalError,
                onReload: refreshMsp,
                onToggleNode: toggleNode,
                onSaveSignals: saveSignals,
                onToggleNotify: toggleNotify,
                onAnswer: answerPending,
                useSessions,
              })
              : visibleTab === 'pens'
              ? h(PensView, { snapshot: pensSnap, loading: pensLoading, onRefresh: refreshPens })
              : h(OverviewView, {
                msp,
                mspError,
                skillState,
                mcpStats,
                pensSnapshot: pensSnap,
                onGoTab: setTab,
              })),
          visibleTab === 'mcp'
            ? h('div', { className: 'dcon-foot' },
              h('span', { className: 'spacer' }),
              h('span', { className: 'dcon-ok' }, '写操作即时生效；页面每 5 秒自动跟上宿主'))
            : null,
          toast ? h('div', { className: 'dcon-toast-f', role: 'status', 'aria-live': 'polite' }, toast) : null,
          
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
