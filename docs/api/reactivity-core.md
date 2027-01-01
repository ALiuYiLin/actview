---
description: 响应式核心 API：ref、reactive、readonly、computed、watch 与响应式判型工具。
---

# 响应式核心 {#reactivity-core}

以下 API 均由 `actview` 聚合入口导出。响应式系统在读取时收集依赖、在写入时触发更新；它既能驱动组件渲染，也能驱动独立的 `computed`、`watch`、`effect`。

```ts
import { computed, reactive, ref, watch } from 'actview'
```

::: tip 显式读取 `.value`
JSX 表达式、组件 props 与 Context 值不会自动解包 ref。在渲染函数、事件回调和普通 TypeScript 代码中都要写 `count.value`。`reactive()` 深层对象属性的 ref 解包是另一条规则，见 [`reactive()`](#reactive)。
:::

## ref() 与 shallowRef()

```ts
function ref<T>(value: T): Ref<UnwrapRef<T>>
function ref<T = any>(): Ref<T | undefined>
```

`ref` 返回带 `.value` 的响应式引用。传入对象或数组时，`.value` 内部会被深度转换为响应式代理；写入 `.value` 触发依赖它的 effect。无参调用返回 `Ref<T | undefined>`。

```ts
import { ref } from 'actview'

const count = ref(0)
count.value++

const profile = ref({ name: 'ActView', tags: ['docs'] })
profile.value.tags.push('api') // 对象值默认深度响应式
```

如果传入的值已经是 ref，`ref` 会原样返回它，不再包一层。

```ts
function shallowRef<T>(value: T): ShallowRef<T>
function shallowRef<T = any>(): ShallowRef<T | undefined>
```

`shallowRef` 只追踪 `.value` 的整体替换，不把内部对象转换为响应式。内部属性变化不会触发更新；确实需要手动触发时使用 `triggerRef`。

```ts
import { shallowRef, triggerRef } from 'actview'

const state = shallowRef({ count: 0 })
state.value.count++ // 不触发
state.value = { count: 1 } // 替换整个值，触发

state.value.count++ // 仍不触发
triggerRef(state) // 手动触发依赖该 ref 的 effect
```

### triggerRef()

```ts
function triggerRef(ref: Ref): void
```

手动触发所有依赖该 ref 的 effect。它不修改 ref 的当前值。典型用途是在修改 `shallowRef` 内部对象后补发通知。

## isRef()、unref() 与 toValue()

```ts
function isRef<T>(r: Ref<T> | unknown): r is Ref<T>
function unref<T>(ref: MaybeRef<T> | ComputedRef<T>): T
function toValue<T>(source: MaybeRefOrGetter<T>): T
```

- `isRef(value)`：value 是 ref 对象（`ref`、`shallowRef`、`computed` 等）时返回 `true`。
- `unref(value)`：ref 返回 `.value`，其他值原样返回；不会调用函数。
- `toValue(source)`：ref 返回 `.value`，getter 函数会被调用，其余值原样返回。

```ts
import { isRef, ref, toValue, unref } from 'actview'

const count = ref(1)

isRef(count) // true
isRef(1) // false
unref(count) // 1
unref(1) // 1
toValue(() => 2) // 2
toValue(ref(3)) // 3
```

## toRef() 与 toRefs()

`toRef` 的签名：

```ts
function toRef<T>(
  value: T,
): T extends () => infer R
  ? Readonly<Ref<R>>
  : T extends Ref
    ? T
    : Ref<UnwrapRef<T>>

function toRef<T extends object, K extends keyof T>(
  object: T,
  key: K,
): ToRef<T[K]>

function toRef<T extends object, K extends keyof T>(
  object: T,
  key: K,
  defaultValue: T[K],
): ToRef<Exclude<T[K], undefined>>

function toRefs<T extends object>(object: T): ToRefs<T>
```

```ts
import { reactive, toRef, toRefs } from 'actview'

const state = reactive({ count: 0, name: 'ActView' })

const count = toRef(state, 'count')
count.value++ // 等价于 state.count++

const { name } = toRefs(state)
name.value = 'Docs' // 写回 state.name
state.name = 'ActView' // name.value 再次变为 'ActView'
```

要点：

- `toRef(existingRef)` 返回传入的 ref 本身。
- `toRef(getter)` 返回只读 ref；读取 `.value` 时调用 getter。
- `toRef(object, key)` 的 ref 与对象的该属性双向同步；第三个参数是属性为 `undefined` 时使用的默认值。
- `toRef(value)` 对普通值等价于创建一个新的 `ref(value)`。
- `toRefs(object)` 期望传入响应式对象；开发模式下传入普通对象会告警。结果对象的每个属性都指向源对象对应属性的 ref。
- 组件 `props` 本身是 `shallowReactive` 代理，可以使用 `toRef(props, 'key')`；需要默认值、类型转换或批量 `rest` 时使用 [useProps / useProp](./composition-api#use-props)。

## customRef() 与 proxyRefs()

```ts
type CustomRefFactory<T, S = T> = (
  track: () => void,
  trigger: () => void,
) => {
  get: () => T
  set: (value: S) => void
}

function customRef<T, S = T>(factory: CustomRefFactory<T, S>): Ref<T, S>
```

`customRef` 允许自行控制何时收集依赖、何时触发更新。`get` 中必须调用 `track()`，`set` 中在合适的时机调用 `trigger()`：

```ts
import { customRef } from 'actview'

const count = customRef<number>((track, trigger) => {
  let value = 0

  return {
    get() {
      track()
      return value
    },
    set(next) {
      value = next
      trigger()
    },
  }
})
```

```ts
function proxyRefs<T extends object>(objectWithRefs: T): ShallowUnwrapRef<T>
```

`proxyRefs` 为包含 ref 的普通对象创建代理：读取属性时返回 ref 的值，给该属性赋普通值时写回对应 ref 的 `.value`。它只做浅层 ref 解包，不会把普通对象变成深度响应式对象；如果传入的对象本身已是响应式对象，则原样返回。

```ts
import { proxyRefs, ref } from 'actview'

const count = ref(0)
const state = proxyRefs({ count })

state.count // 0
state.count = 5 // 写回 count.value
count.value // 5
```

## reactive() 与 shallowReactive() {#reactive}

```ts
function reactive<T extends object>(target: T): Reactive<T>
function shallowReactive<T extends object>(target: T): ShallowReactive<T>
```

`reactive` 返回深度响应式代理：

```ts
import { reactive } from 'actview'

const state = reactive({
  count: 0,
  todos: [] as { id: number; text: string }[],
})

state.count++
state.todos.push({ id: 1, text: '学习 ActView' })
```

支持的对象类型包括普通对象、数组、`Map`、`Set`、`WeakMap`、`WeakSet`：

```ts
const map = reactive(new Map<string, number>())
map.set('a', 1)
map.get('a') // 1

const set = reactive(new Set<number>())
set.add(1)
set.has(1) // true
```

行为：

- 对同一个原始对象重复调用 `reactive` 会返回同一个代理；对已经是代理的对象调用也会返回原代理。
- 对只读代理调用 `reactive` 会原样返回那个只读代理。
- 深层 `reactive` 对象会把属性位置上的 ref 解包为它的值（数组整数索引除外）。JSX、`shallowReactive` 的 props 和 Context 值则不会自动解包 ref。
- 不要通过 `toRaw()` 得到的原始对象修改状态来绕过追踪；读取原始对象不会建立依赖，写入也不会触发更新。

`shallowReactive` 只代理第一层：

```ts
import { shallowReactive } from 'actview'

const state = shallowReactive({
  count: 0,
  nested: { count: 1 },
})

state.count++ // 触发
state.nested.count++ // 不触发：nested 没有被代理
state.nested = { count: 2 } // 顶层属性被替换，触发
```

嵌套值如果是其他响应式对象，仍会保留它自己的响应式行为。

## readonly() 与 shallowReadonly()

```ts
function readonly<T extends object>(
  target: T,
): DeepReadonly<UnwrapNestedRefs<T>>

function shallowReadonly<T extends object>(target: T): Readonly<T>
```

`readonly` 返回深度只读代理：读取行为保持不变并继续收集依赖，对任意层级的写入、删除等变更会被拦截，不会修改原始对象，开发模式下会输出警告。

```ts
import { readonly } from 'actview'

const frozen = readonly({ count: 0, nested: { count: 1 } })
frozen.count = 1 // 警告，不生效
frozen.nested.count = 2 // 警告，不生效
```

`readonly` 可以包裹 `reactive` 对象；对 `readonly(reactive(...))` 的结果，`isReactive` 与 `isReadonly` 都返回 `true`。

`shallowReadonly` 只把第一层设为只读：

```ts
import { shallowReadonly } from 'actview'

const state = shallowReadonly({ count: 0, nested: { count: 1 } })
state.count = 1 // 警告，不生效
state.nested.count = 2 // 可写：nested 不是只读代理
```

## markRaw()、toRaw() 与判型工具

```ts
function markRaw<T extends object>(value: T): Raw<T>
function toRaw<T>(observed: T): T

function isReactive(value: unknown): boolean
function isReadonly(value: unknown): boolean
function isProxy(value: unknown): boolean
function isShallow(value: unknown): boolean
```

| API | 说明 |
| --- | --- |
| `markRaw(value)` | 标记对象，使 `reactive` / `readonly` 等不再把它转换为代理；返回被标记的对象。 |
| `toRaw(value)` | 逐层取出原始对象；非代理值原样返回。 |
| `isReactive(value)` | 是否为响应式代理；`readonly(reactive(...))` 也返回 `true`。 |
| `isReadonly(value)` | 是否为只读代理（`readonly` / `shallowReadonly`）。 |
| `isProxy(value)` | 是否为 `reactive` 或 `readonly` 创建的代理。 |
| `isShallow(value)` | 是否为浅层版本，包括 `shallowReactive`、`shallowReadonly` 与 `shallowRef`。 |

```ts
import {
  isProxy,
  isReactive,
  isReadonly,
  markRaw,
  reactive,
  readonly,
  toRaw,
} from 'actview'

const raw = { count: 0 }
const state = reactive(raw)

toRaw(state) === raw // true
isReactive(state) // true
isProxy(state) // true

const readOnlyState = readonly(state)
isReadonly(readOnlyState) // true
isReactive(readOnlyState) // true

const plain = markRaw({ secret: true })
const withPlain = reactive({ data: plain })
withPlain.data === plain // true：marked 对象不会被代理
```

## computed() {#computed}

```ts
function computed<T>(
  getter: ComputedGetter<T>,
  debugOptions?: DebuggerOptions,
): ComputedRef<T>

function computed<T, S = T>(
  options: WritableComputedOptions<T, S>,
  debugOptions?: DebuggerOptions,
): WritableComputedRef<T, S>
```

`computed` 基于 getter 惰性求值并缓存结果；只有依赖变化后再次读取时才重新计算。`getter` 可以接收上一次的结果作为可选参数。

```ts
import { computed, ref } from 'actview'

const price = ref(10)
const total = computed(() => price.value * 2)

total.value // 20，首次求值时计算
total.value // 20，命中缓存
price.value = 20
total.value // 40，依赖变化后重算
```

传入 `get` / `set` 对象创建可写 computed：

```ts
import { computed, ref } from 'actview'

const first = ref('Ada')
const last = ref('Lovelace')

const fullName = computed({
  get: () => `${first.value} ${last.value}`,
  set: (value: string) => {
    const [nextFirst, nextLast] = value.split(' ')
    first.value = nextFirst
    last.value = nextLast ?? ''
  },
})

fullName.value = 'Grace Hopper'
```

- 只有 getter 的 computed 是只读的；开发模式下给它赋值会输出警告。
- `ComputedRef<T>` 只有只读的 `value`；`WritableComputedRef<T, S>` 提供写入。
- `debugOptions` 支持 `onTrack` / `onTrigger` 调试回调（开发模式）。
- computed 不是 `ReactiveEffect`，不会被 `EffectScope` 直接捕获；它在被读取时惰性求值并缓存，依赖变化后下次读取时重算。

## watch() 与 watchEffect() {#watch}

```ts
function watch(
  source: WatchSource | WatchSource[] | WatchEffect | object,
  cb?: WatchCallback | null,
  options?: WatchOptions,
): WatchHandle

function watchEffect(
  effect: WatchEffect,
  options?: WatchEffectOptions,
): WatchHandle
```

```ts
type WatchSource<T = any> =
  | Ref<T, any>
  | ComputedRef<T>
  | (() => T)

type WatchCallback<V = any, OV = any> = (
  value: V,
  oldValue: OV,
  onCleanup: OnCleanup,
) => any

type WatchEffect = (onCleanup: OnCleanup) => void
```

`watch` 可侦听的源：

- 单个 `Ref` / `ComputedRef`（包括 `ref`、`shallowRef`、`computed` 的返回值）；
- getter 函数，依赖函数内部读取的响应式数据；
- 由上述源与 reactive 对象组成的数组，回调接收对应的新值数组与旧值数组；
- reactive 对象本身；默认深度监听，回调中的新旧值是同一个对象。

```ts
import { reactive, ref, watch } from 'actview'

const count = ref(0)
const state = reactive({
  name: 'ActView',
  profile: { city: 'Shanghai' },
})

// 单个 ref + 清理回调
const handle = watch(
  count,
  (value, oldValue, onCleanup) => {
    console.log(value, oldValue)
    onCleanup(() => console.log('清理上一次副作用'))
  },
  { flush: 'post' },
)

// getter 与多个源
watch(
  [count, () => state.name],
  ([nextCount, nextName], [prevCount, prevName]) => {
    console.log(nextCount, nextName, prevCount, prevName)
  },
)

// reactive 对象默认深度监听，next === prev
watch(state, (next, prev) => {
  console.log(next === prev)
})
```

### WatchOptions

| 选项 | 说明 |
| --- | --- |
| `immediate` | 创建侦听器时立即执行一次回调，此时旧值为 `undefined`（多源时为 `[]`）。首次回调总是同步执行，不受 `flush` 影响。 |
| `deep` | 是否深度遍历。reactive 对象源默认深度监听；`deep: false`（或 `0`）只追踪第一层属性；数字表示遍历深度。对 ref 或 getter 返回的对象，需要显式设置 `deep: true` 才会追踪嵌套变化。 |
| `once` | 回调执行一次后自动停止。仅适用于带回调的 `watch`，不属于 `watchEffect` 的选项。 |
| `flush` | 触发后的调度时机：`'pre'`（默认）在组件更新前执行；`'post'` 在组件 DOM 更新提交后执行；`'sync'` 在依赖触发时同步执行。 |
| `scheduler` | 自定义调度器 `(job: () => void, isFirstRun: boolean) => void`。传入后 `flush` 被忽略，由调度器决定何时执行 job。带回调的 `watch` 首次求值仍直接执行，`immediate` 首次回调仍同步执行；`watchEffect` 的首次执行会以 `isFirstRun = true` 调用调度器，调度器需要执行 job 才能完成首次求值。 |
| `onTrack` / `onTrigger` | 调试回调，接收 `DebuggerEvent`（开发模式）。 |
| `onWarn` | 收到无效侦听源时的告警输出函数。 |

补充：

- `watch` 省略回调时按 `watchEffect` 语义运行（立即执行并自动追踪依赖）；通常直接使用 `watchEffect`。
- 回调的第三参 `onCleanup` 用于注册清理函数；它在下一次回调执行前、主动停止、`once` 自动停止或组件卸载时调用。
- `watch` 与 `watchEffect` 返回 `WatchHandle`。它本身是可调用的停止函数，同时提供 `.stop()`、`.pause()`、`.resume()`。
- `pause()` 后不执行回调；`resume()` 恢复调度。若暂停期间依赖发生了变化，恢复后会按当前调度配置补跑一次。
- 在组件 `setup` 的同步窗口中创建的 `watch` / `watchEffect` 会自动注册到组件作用域，组件真正卸载时自动停止并执行清理；KeepAlive 失活不会停止它们。
- clean-up 不会在侦听器创建时执行；首次调用回调时只注册清理函数。

```ts
handle.pause()
handle.resume()
handle.stop()
handle() // 等价于 handle.stop()
```

### watchEffect()

`watchEffect` 立即执行一次回调并自动收集依赖；之后依赖变化时按 `flush` 重新执行。使用默认 flush 调度时，首次执行总是同步，即使 `flush` 为 `'post'`；后续触发才遵循 `flush`。传入自定义 `scheduler` 时，首次执行会以 `isFirstRun = true` 交给调度器。

```ts
import { ref, watchEffect } from 'actview'

const id = ref(1)

const stop = watchEffect((onCleanup) => {
  const currentId = id.value
  const timer = window.setTimeout(() => {
    console.log('加载', currentId)
  }, 100)

  onCleanup(() => window.clearTimeout(timer))
})

id.value = 2 // 后续执行按默认 flush: 'pre' 进入微任务队列
stop()
```

`WatchEffectOptions` 是移除了 `immediate`、`deep`、`once` 的 `WatchOptions`；公开选项包括 `flush`、`scheduler`、`onTrack`、`onTrigger` 与 `onWarn`。`watchEffect` 回调通过 `onCleanup` 参数，或 [onWatcherCleanup()](./reactivity-advanced#onwatchercleanup)，注册清理函数。

## 调试与判定枚举

```ts
enum TrackOpTypes {
  GET = 'get',
  HAS = 'has',
  ITERATE = 'iterate',
}

enum TriggerOpTypes {
  SET = 'set',
  ADD = 'add',
  DELETE = 'delete',
  CLEAR = 'clear',
}

enum ReactiveFlags {
  SKIP = '__av_skip',
  IS_REACTIVE = '__av_isReactive',
  IS_READONLY = '__av_isReadonly',
  IS_SHALLOW = '__av_isShallow',
  RAW = '__av_raw',
  IS_REF = '__av_isRef',
}
```

`TrackOpTypes` / `TriggerOpTypes` 用于 `DebuggerEvent.type`；`ReactiveFlags` 是响应式对象上的内部标记键。这些枚举均由 `actview` 导出，普通业务通常不需要直接使用。

## 类型

以下类型均由 `actview` 导出：

| 类型 | 说明 |
| --- | --- |
| `Ref<T, S = T>` | 带 `get value(): T` / `set value(_: S)` 的 ref。 |
| `ShallowRef<T = any, S = T>` | 浅层 ref。 |
| `ComputedRef<T>` | 只读 computed。 |
| `WritableComputedRef<T, S = T>` | 可写 computed。 |
| `MaybeRef<T>` | `T \| Ref<T> \| ShallowRef<T> \| WritableComputedRef<T>`。 |
| `MaybeRefOrGetter<T>` | `MaybeRef<T> \| ComputedRef<T> \| (() => T)`。 |
| `ToRef<T>` / `ToRefs<T>` | `toRef` / `toRefs` 的返回类型。 |
| `ComputedGetter<T>` / `ComputedSetter<T>` | `(oldValue?: T) => T` / `(newValue: T) => void`。 |
| `WritableComputedOptions<T, S = T>` | `{ get: ComputedGetter<T>; set: ComputedSetter<S> }`。 |
| `WatchSource<T>` | `Ref<T, any> \| ComputedRef<T> \| (() => T)`。 |
| `WatchCallback<V, OV>` | `(value: V, oldValue: OV, onCleanup: OnCleanup) => any`。 |
| `OnCleanup` / `WatchCleanup` | `(cleanupFn: () => void) => void`。 |
| `WatchOptions` / `WatchEffectOptions` | `watch` / `watchEffect` 的选项。 |
| `WatchScheduler` | `(job: () => void, isFirstRun: boolean) => void`。 |
| `WatchStopHandle` | `() => void`，停止侦听器。 |
| `WatchHandle` | 继承 `WatchStopHandle`（可直接调用停止），并提供 `pause` / `resume` / `stop`。 |
| `Reactive<T>` / `ShallowReactive<T>` | `reactive` / `shallowReactive` 的返回类型。 |
| `DeepReadonly<T>` | `readonly` 的返回类型。 |
| `UnwrapRef<T>` / `UnwrapNestedRefs<T>` | ref 解包类型。 |
| `ComputedOptions<T>` | `WritableComputedOptions<T>` 的别名。 |
| `DebuggerOptions` / `DebuggerEvent` | 依赖追踪 / 触发调试选项与事件。 |

更多外部类型（`App`、`Component`、`VNode` 等）见[类型参考](./utility-types)。

## 下一步

- [API：响应式进阶](./reactivity-advanced)：`EffectScope`、`effect`、`nextTick`、调度与批处理
- [API：组合式 API](./composition-api)：`useProps`、生命周期与 Context
- [指南：响应式基础](/guide/essentials/reactivity)：在组件中使用响应式状态
- [指南：响应式原理](/guide/in-depth/reactivity-in-depth)：依赖收集与触发过程
