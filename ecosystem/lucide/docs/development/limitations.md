---
env: dev
description: ActView Lucide 的已知实现限制（开发文档）。
---

# 已知限制与后续事项

本文档记录 `@actview/lucide` 当前实现中的限制，仅供开发环境查看。面向用户的使用建议保留在[可访问性](/guide/accessibility)页面。

## SVG title

当前 ActView 的 SVG 标签白名单**不包含 `title`**，因此：

```tsx
<Camera>
  <title>Camera</title>
</Camera>
```

中的 `title` 不会按 SVG 命名空间创建，不能依赖它提供可访问名称。请优先使用：

- 图标上的 `aria-label`；
- 关联其他元素的 `aria-labelledby`；
- `<desc>` children；
- 外层交互元素（按钮、链接）自身的文字或 `aria-label`。

## 后续方向

- 评估在 ActView 的 SVG 标签白名单中支持 `title`，再更新本页并恢复用户文档中的相关用法。

## 当前不包含的能力

- 不包含 `DynamicIcon` 动态加载组件。
- 不包含图标生成脚本；`src/icons` 与 `src/aliases` 是已提交的 Lucide 快照。
