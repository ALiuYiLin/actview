---
description: 主题 Context 示例：createContext、Provider 与 useContext，以及 store-as-is 的响应式要点。
---

# 主题 Context {#theme-context}

用 Context 在组件树中共享主题：父组件通过 `createContext` 创建上下文，用 `Provider` 传入响应式对象，子组件通过 `useContext` 读取并随主题切换自动更新。

## 在线体验

点击按钮切换主题；下方的小标签是一个独立的消费组件，它从 Context 读取主题并自行更新：

:::demo 切换主题：`Provider` 传入 `reactive` 对象，子组件用 `useContext` 读取
demo/theme-context
:::

## 要点

- `createContext(defaultValue)` 返回上下文对象，同时提供 `.Provider`；本示例使用 `<ThemeContext.Provider value={state}>`；
- Provider 对 value 是 **store-as-is**：只原样存储，不会把普通值变成响应式。要让消费方随变化更新，应该传 `reactive()` 对象、`ref` 本体，或装着 ref 的稳定对象，并在渲染中读取其属性 / `.value`；
- 本示例传入的是 `reactive({ theme: 'light' })` 对象本身。`ThemeBadge` 在 JSX 中读取 `state.theme`，依赖被追踪，所以切换主题后它会自行更新；
- 不要把快照作为 value（例如 `value={{ theme: state.theme }}`）：消费方拿到的只是当时的字符串，无法自行建立依赖；
- 没有 Provider 时，`useContext` 会回退到 `createContext` 的默认值；
- 子组件在 setup 中调用 `useContext` 拿到对象，并在 JSX 中读取属性。setup 阶段会暂停依赖追踪，只有渲染阶段读取的响应式数据才会触发更新。

## 相关文档

- [Context](../guide/components/context)：Provider 嵌套与覆盖
- [响应式基础](../guide/essentials/reactivity)：`reactive` 与 `ref`
