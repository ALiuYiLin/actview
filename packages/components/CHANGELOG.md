# @actview/components

## 1.0.1

### Patch Changes

- 8da6a41: 修复 SSR 相邻文本节点被合并导致 hydration 误报并重建节点的问题。
  
  - SSR 序列化记录首尾文本边界，在相邻文本节点之间输出内部注释分隔符，覆盖直接相邻文本、数组、Fragment、组件与内置组件
  - raw text / RCDATA 元素内部不插入分隔符
  - hydration 识别并移除分隔注释，复用现有文本节点与后续兄弟元素
  - 补充同步/异步 SSR 与 hydration 回归测试
- Updated dependencies [8da6a41]
  - @actview/runtime-core@1.0.1
  - @actview/runtime-dom@1.0.1
