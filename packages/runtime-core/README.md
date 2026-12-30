# @actview/runtime-core

平台无关的组件运行时：

- `defineComponent`、组件实例与生命周期钩子
- `provide` / `useInjects`、`createContext`
- `useProp` / `useProps`、`updateProps`
- 组件挂载与响应式 render effect（`mountComponent`）
- 内置组件注册协议（`registerBuiltin` / `getBuiltin`）
- 平台无关的 VNode 工具（`Fragment` / `Text` / `toVNode` / `normalizeChildren` 等）

不包含任何 DOM 操作；DOM 实现见 `@actview/runtime-dom`，SSR 见 `@actview/server-renderer`。

## 当前边界

VNode 的 DOM diff / keyed patch 依赖具体宿主节点操作，当前保留在 `@actview/runtime-dom`。
`runtime-core` 提供组件运行时与平台无关的 VNode 工具；若未来支持非 DOM 平台，
可在 core 中引入 `createRenderer(hostOps)` 再把 patch 算法下沉为平台无关实现。

## 依赖

- `@actview/reactivity`
- `@actview/jsx`（VNode 类型契约）

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
