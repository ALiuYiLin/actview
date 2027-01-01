---
'vitepress-actview': patch
---

简化默认主题基础组件并移除旧式 scopedId 转发逻辑。

- VPButton / VPLink 改用更简洁的属性和样式合并方式
- 默认主题组件不再手工把 scopedId 转成属性，统一由 JSX scoped 编译/运行时处理
