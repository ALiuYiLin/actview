# @actview/runtime-core

平台无关的组件运行时：

- `defineComponent`、组件实例与生命周期钩子
- `provide` / `useInjects`、`createContext`
- `getCurrentInstance`、`useId`、`useProp` / `useProps`
- 公共 VNode 类型与创建工具（`Fragment` / `Text` / `createTextVNode` / `createFragmentVNode`）

不包含任何 DOM 操作；DOM 实现见 `@actview/runtime-dom`，SSR 见 `@actview/server-renderer`。

## 内部入口

兄弟包使用的底层能力与内部类型通过 `@actview/runtime-core/internal` 提供（不保证稳定）：

- 组件挂载与更新：`mountComponent` / `updateProps` / `queuePostHooks`
- 内置组件协议：`registerBuiltin` / `getBuiltin` / `BuiltinHandler`
- VNode 内部工具：`toVNode` / `normalizeChildren` / `resolveDynamicVNode` / `getChildren`
- 内部类型：`RendererDeps` / `InternalVNode` / `InternalComponentInstance` 等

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
