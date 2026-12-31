// ============================================================
// @actview/reactivity
//   响应式内核移植自 Vue 3.5.39 (@vue/reactivity)，
//   Copyright (c) 2018-present, Yuxi (Evan) You and Vue contributors.
//   Licensed under the MIT License.
//
//   内核之上保留 ActView 的组件调度适配层：
//   scheduler.ts / renderEffect.ts / watch-actview.ts
// ============================================================

export {
  ref,
  shallowRef,
  isRef,
  toRef,
  toValue,
  toRefs,
  unref,
  proxyRefs,
  customRef,
  triggerRef,
  type Ref,
  type MaybeRef,
  type MaybeRefOrGetter,
  type ToRef,
  type ToRefs,
  type UnwrapRef,
  type ShallowRef,
  type ShallowUnwrapRef,
  type RefUnwrapBailTypes,
  type CustomRefFactory,
} from './ref'
export {
  reactive,
  readonly,
  isReactive,
  isReadonly,
  isShallow,
  isProxy,
  shallowReactive,
  shallowReadonly,
  markRaw,
  toRaw,
  toReactive,
  toReadonly,
  type Raw,
  type DeepReadonly,
  type ShallowReactive,
  type UnwrapNestedRefs,
  type Reactive,
  type ReactiveMarker,
} from './reactive'
export {
  computed,
  type ComputedRef,
  type WritableComputedRef,
  type WritableComputedOptions,
  type ComputedGetter,
  type ComputedSetter,
  type ComputedRefImpl,
} from './computed'
export {
  effect,
  stop,
  enableTracking,
  pauseTracking,
  resetTracking,
  onEffectCleanup,
  ReactiveEffect,
  EffectFlags,
  type ReactiveEffectRunner,
  type ReactiveEffectOptions,
  type EffectScheduler,
  type DebuggerOptions,
  type DebuggerEvent,
  type DebuggerEventExtraInfo,
} from './effect'
export {
  trigger,
  track,
  ITERATE_KEY,
  ARRAY_ITERATE_KEY,
  MAP_KEY_ITERATE_KEY,
} from './dep'
export {
  effectScope,
  EffectScope,
  getCurrentScope,
  onScopeDispose,
} from './effectScope'
export { reactiveReadArray, shallowReadArray } from './arrayInstrumentations'
export { TrackOpTypes, TriggerOpTypes, ReactiveFlags } from './constants'

// 监听：ActView 包装层（Vue watch 内核 + flush 队列 + watchEffect）
export {
  watch,
  watchEffect,
  type WatchOptions,
  type WatchCleanup,
  type WatchEffectOptions,
} from './watch-actview'
export {
  getCurrentWatcher,
  traverse,
  onWatcherCleanup,
  WatchErrorCodes,
  type WatchCallback,
  type WatchEffect,
  type WatchSource,
  type WatchScheduler,
  type WatchStopHandle,
  type WatchHandle,
  type OnCleanup,
} from './watch'

// ActView 组件调度与渲染 effect 适配层（非 Vue 公共 API）
export { nextTick } from './scheduler'

// ---- ActView 兼容类型别名（供门面与既有代码使用） ----
export type ShallowReadonly<T> = Readonly<T>
import type { WritableComputedOptions } from './computed'
export type ComputedOptions<T = any> = WritableComputedOptions<T>

// ============================================================
// 工厂函数类型（typeof X）——把「创建响应式对象」的能力作为一等公民传递
//   用途:高阶封装的形参（注入工厂/测试替身）、库作者把工厂作为 API 返回。
//   示例:function useStateLike(create: RefFactory<number>) { const n = create(0); … }
// 保留完整重载签名（typeof X 天然携带）,泛型调用处照常推导。
// readonly/shallowReadonly 因与 TS 关键字同名,以别名导入后取 typeof。
// ============================================================
import {
  reactive,
  readonly as readonlyImpl,
  shallowReadonly as shallowReadonlyImpl,
  shallowReactive,
} from './reactive'
import { computed } from './computed'
import { ref, shallowRef, toRef, toRefs } from './ref'
import { watch, watchEffect } from './watch-actview'

export type RefFactory = typeof ref
export type ShallowRefFactory = typeof shallowRef
export type ReactiveFactory = typeof reactive
export type ShallowReactiveFactory = typeof shallowReactive
export type ReadonlyFactory = typeof readonlyImpl
export type ShallowReadonlyFactory = typeof shallowReadonlyImpl
export type ComputedFactory = typeof computed
export type ToRefFactory = typeof toRef
export type ToRefsFactory = typeof toRefs
export type WatchFactory = typeof watch
export type WatchEffectFactory = typeof watchEffect

// 兄弟运行时包共享的调度与 render effect 适配能力（不由 actview 聚合导出）
export {
  queueJob,
  queuePreFlushCb,
  queuePostFlushCb,
  registerPostFlushHook,
  markErrorHandled,
  isErrorHandled,
} from './scheduler'
export {
  runEffect,
  RenderEffect,
  type RenderEffectOptions,
  type RunEffectOptions,
} from './renderEffect'
