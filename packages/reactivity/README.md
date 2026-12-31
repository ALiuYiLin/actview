# @actview/reactivity

ActView 响应式系统。内核移植自 Vue 3.5.39 的 `@vue/reactivity`（MIT，版权与许可证见仓库根目录 [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)），并保留 ActView 的组件调度与渲染适配层。

```ts
import { reactive, ref, computed, watch } from '@actview/reactivity'

const state = reactive({ count: 0 })
const double = computed(() => state.count * 2)
watch(() => state.count, (value) => console.log(value))
```

## 内核能力

- Vue 3.5 的 `Dep` / `Link` / `Subscriber` 依赖图、`batch` 批处理与版本号快速路径
- `reactive` / `shallowReactive` / `readonly` / `shallowReadonly` / `markRaw` / `toRaw` / `toReactive` / `toReadonly`
- `ref` / `shallowRef` / `customRef` / `triggerRef` / `proxyRefs` / `toRef` / `toRefs` / `unref` / `toValue`
- `computed`：值未变化时不向下游传播；支持 getter `oldValue` 与可写 computed
- `watch`：`WatchHandle.pause()/resume()/stop()`、`deep: boolean | number`、`scheduler`、`onWarn`、`onWatcherCleanup` 等
- `effect` / `stop` / `onEffectCleanup` / `effectScope` / `onScopeDispose`（含 pause/resume、异步上下文保护）
- 数组方法完整插桩；Map / Set / WeakMap / WeakSet 专用 handler，按 key 精确触发
- `TrackOpTypes` / `TriggerOpTypes` / `ReactiveFlags` / `EffectFlags` 等调试与底层导出

已按“去除历史兼容”删除 Vue 的 `computed.effect` 兼容字段与 `_dirty` 历史分支。

## 自动解包规则（Vue 语义）

| 场景 | 是否解包 ref | 写入 |
|---|---|---|
| `reactive(obj)` 深度 | 是，嵌套对象递归代理 | 旧值为 ref、新值非 ref 时写回 `oldValue.value` |
| `shallowReactive(obj)` | 否 | 不写回 ref，直接替换属性 |
| `readonly(obj)` 深度 | 是，并对结果对象再包 readonly | 只读，拒绝写入 |
| `shallowReadonly(obj)` | 否 | 只读，拒绝写入 |
| reactive 数组整数索引 | 否 | 替换元素，不写回 ref |
| Map / Set / WeakMap / WeakSet | 否 | 存原值 |
| `proxyRefs(obj)` | 顶层属性是 ref 时解包 | 旧值为 ref、新值非 ref 时写回 `oldValue.value` |

JSX / render 函数不在模板编译器范围内，**props 和 children 不会自动解包 ref**（与 Vue render 函数一致）：

```tsx
// 传 ref 本体：子组件自行读取 .value
<Child n={count} />

// 传值：父组件在渲染期读取 .value，同样保持响应式
<Child n={count.value} />
```

`rawRef` / `unrefs` 不是 Vue API，已移除；需要显式取值时使用 `unref` / `toValue` / `.value`，需要“对象属性自动解包且可写回”的活代理时使用 `proxyRefs`。

## ActView 适配层（非 Vue 公共 API）

以下能力由本包根入口导出，供 ActView 运行时内部使用（不保证稳定，且不属于 `actview` 公共聚合 API）：

- 组件调度队列：`queueJob` / `queuePreFlushCb` / `queuePostFlushCb` / `registerPostFlushHook`（`nextTick` 仍为公共 API）
- 调度异常隔离：pre / job / post / post-hook 回调逐个捕获并上报；上层错误链已处理的错误通过 `markErrorHandled` / `isErrorHandled` 去重，回调错误不会让 `nextTick` 拒绝
- `runEffect` / `RenderEffect`：为组件 render effect 保留 `id` / `active` / `stop()` 契约，并映射 Vue 的 `ALLOW_RECURSE` 与调试钩子
- `watch` 包装：在 Vue watch 基础上提供 `flush: 'pre' | 'post' | 'sync'`（默认 `pre`）与 `watchEffect`

## `__DEV__` 宏

响应式源码在测试和 Vite 开发模式下通过构建期 define 注入 `__DEV__ = true`，Rollup 产物构建注入 `false`；类型声明见 `src/env.d.ts`。

## 开发

```bash
pnpm build   # Rollup 打包 dist（含 shared 外部依赖）
pnpm test    # 根目录 vitest
```

## License

MIT。移植自 Vue 的部分遵循 Vue 的 MIT 许可证，详见根目录 `THIRD_PARTY_NOTICES.md`。
