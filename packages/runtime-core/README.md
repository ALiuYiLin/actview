# @actview/runtime-core

平台无关的组件运行时：

- `defineComponent`、组件实例与生命周期钩子
- `createContext` / `useContext`（React 风格上下文）
- `getCurrentInstance`、`useId`、`useProp` / `useProps`
- 公共 VNode 类型与创建工具（`Fragment` / `Text` / `createTextVNode` / `createFragmentVNode`）
- 根节点属性透传：全局 `inheritAttrs` 白名单默认 `class` / `style` / `data-v-*`，属性保留在 props 中，同时镜像到唯一根节点

不包含任何 DOM 操作；DOM 实现见 `@actview/runtime-dom`，SSR 见 `@actview/server-renderer`。

## 共享组件执行

客户端 `mountComponent` 与 SSR 共用 `componentSetup`：

- `createComponentProps`：key/ref 过滤后的 props
- `createComponentSetupState`：组件 setup 状态与生命周期 hook 数组
- `runComponentSetup`：currentInstance / SSR setup 状态管理
- `runComponentRender`：currentRenderingInstance 窗口

客户端在此基础上追加 EffectScope、render effect、调度与卸载逻辑；SSR 只执行 setup + render + serverPrefetch。

## 运行时内部共享能力

以下底层能力与内部类型由本包根入口导出，供兄弟运行时包使用（不保证稳定，且不由 `actview` 公共聚合入口导出）：

- 组件挂载与更新：`mountComponent` / `updateProps` / `queuePostHooks`
- 内置组件协议：`registerBuiltin` / `getBuiltin` / `BuiltinHandler`
- VNode 内部工具：`toVNode` / `normalizeChildren` / `resolveDynamicVNode` / `getChildren`
- 根节点属性透传：`DEFAULT_INHERIT_ATTRS` / `resolveInheritAttrs` / `applyInheritAttrsToRoot`
- 内部类型：`RendererDeps` / `InternalVNode` / `InternalComponentInstance` 等

## 当前边界

VNode 的 DOM diff / keyed patch 依赖具体宿主节点操作，当前保留在 `@actview/runtime-dom`。
`runtime-core` 提供组件运行时与平台无关的 VNode 工具；若未来支持非 DOM 平台，
可在 core 中引入 `createRenderer(hostOps)` 再把 patch 算法下沉为平台无关实现。

## 依赖

- `@actview/reactivity`
- `@actview/jsx`（VNode 类型契约）
- `@actview/shared`（class/style 归一化）

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
