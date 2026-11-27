// 引擎 import 断链的补齐层（对应参考包 lib/memories/index-io.js 的 writeFileAtomically）。
//
// 为什么要这个文件而不是改引擎的 import 行：engine/ 下的源码与上游 v0.23.0 **逐字节一致**
// （便于将来按上游 diff 跟进）。断掉的只有两个相对路径，都在这里补上：
//   ../hub.js            → engine/hub.js
//   ../memories/index-io.js → 本文件
export { writeFileAtomically, writeFileAtomicBinary, renameWithRetry, TRANSIENT_RENAME_CODES } from '../atomic-write.js'
