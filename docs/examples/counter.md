---
description: 计数器示例：用 ref 保存计数，演示事件处理与重置。
---

# 计数器 {#counter}

最基础的响应式示例：`ref` 保存计数，按钮事件修改状态，组件自动更新。

## 在线体验

下面的计数器就是**当前页面真实运行的 ActView 组件**，点击「查看源码」可以看到完整实现：

:::demo 一个用 `ref` 保存计数的计数器：加一、减一、重置
demo/counter
:::

## 要点

- `count.value` 是唯一的数据源：渲染时读取，事件中写入，两种操作都通过同一个 ref；
- 修改 `count.value` 后，读取它的渲染会自动重新执行，无需手动操作 DOM；
- 在 JSX 中读取 ref 必须显式写 `.value`，JSX 不会自动解包；
- 事件 prop 使用 camelCase 的 `onClick`，ActView 会把它绑定为原生 `click` 事件。

## 相关文档

- [响应式基础](../guide/essentials/reactivity)：`ref` / `reactive`
- [事件处理](../guide/essentials/event-handling)：`onClick` 等事件 prop
