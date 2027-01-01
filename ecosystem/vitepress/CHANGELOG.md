# vitepress-actview

## 0.0.1

### Patch Changes

- 8da6a41: 简化默认主题基础组件并移除旧式 scopedId 转发逻辑。
  
  - VPButton / VPLink 改用更简洁的属性和样式合并方式
  - 默认主题组件不再手工把 scopedId 转成属性，统一由 JSX scoped 编译/运行时处理
- Updated dependencies [8da6a41]
  - @actview/jsx@2.0.0
  - actview@5.0.1
