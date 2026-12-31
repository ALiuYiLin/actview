---
description: ActView 示例：计数器、温度转换、待办清单与主题 Context，均可在线体验并查看源码。
---

# 示例 {#examples}

下面是一组完整的 ActView 示例，覆盖 `ref`、`reactive`、`computed` 与 Context。每个示例都是**当前页面真实运行的 ActView 组件**：可以直接交互，也可以点击「查看源码」展开并复制完整实现。

## 基础

| 示例 | 说明 |
| --- | --- |
| [计数器](./counter) | `ref` 与事件处理：加一、减一、重置 |
| [温度转换](./temperature-converter) | 可写 `computed`：摄氏与华氏双向换算 |
| [待办清单](./todo-list) | `reactive` 数组、keyed 列表与 `computed` 未完成数量 |

## 组件与状态

| 示例 | 说明 |
| --- | --- |
| [主题 Context](./theme-context) | `createContext` + `Provider` + `useContext`，演示 store-as-is |

::: tip 关于示例源码
示例组件位于 `docs/examples/demo/`，由 `@actview/vitepress-plugin-demo` 读取并在页面中渲染。示例只定义组件、不调用 `createApp`；复制到自己的应用时，按 [快速上手](../guide/quick-start) 创建入口并挂载即可。
:::
