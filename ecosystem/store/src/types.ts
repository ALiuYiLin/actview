// ============================================================
// @actview/store 类型
//   公开接口对齐 Pinia 4；组件层差异见 README。
// ============================================================

import type {
  App,
  ComputedRef,
  DebuggerEvent,
  EffectScope,
  Ref,
  ToRef,
  ToRefs,
  UnwrapRef,
  WatchOptions,
  WritableComputedRef,
} from 'actview'

/** store 状态的约束类型 */
export type StateTree = Record<string | number | symbol, any>

/** @internal */
export type _Method = (...args: any[]) => any

/** @internal */
export type _ActionsTree = Record<string, _Method>

/** @internal */
export type _DeepPartial<T> = {
  [K in keyof T]?: _DeepPartial<T[K]>
}

/** 订阅回调中的变更原因 */
export enum MutationType {
  /** 直接修改：`store.count++` / `store.$state.count++` */
  direct = 'direct',
  /** 通过 `$patch(object)` 修改 */
  patchObject = 'patch object',
  /** 通过 `$patch(fn)` 修改 */
  patchFunction = 'patch function',
}

/** @internal */
export interface _SubscriptionCallbackMutationBase {
  storeId: string
}

/** 直接修改状态时的订阅上下文 */
export interface SubscriptionCallbackMutationDirect
  extends _SubscriptionCallbackMutationBase {
  type: MutationType.direct
  events?: DebuggerEvent
}

/** `$patch(object)` 的订阅上下文 */
export interface SubscriptionCallbackMutationPatchObject<S>
  extends _SubscriptionCallbackMutationBase {
  type: MutationType.patchObject
  events?: DebuggerEvent[]
  payload: _DeepPartial<UnwrapRef<S>>
}

/** `$patch(fn)` 的订阅上下文 */
export interface SubscriptionCallbackMutationPatchFunction
  extends _SubscriptionCallbackMutationBase {
  type: MutationType.patchFunction
  events?: DebuggerEvent[]
}

/** 状态订阅回调中的 mutation 描述 */
export type SubscriptionCallbackMutation<S> =
  | SubscriptionCallbackMutationDirect
  | SubscriptionCallbackMutationPatchObject<S>
  | SubscriptionCallbackMutationPatchFunction

/** 状态订阅回调 */
export type SubscriptionCallback<S> = (
  mutation: SubscriptionCallbackMutation<S>,
  state: UnwrapRef<S>,
) => void

/** @internal */
export interface _StoreOnActionListenerContext<
  Store,
  ActionName extends string,
  A,
> {
  name: ActionName
  store: Store
  args: A extends Record<ActionName, _Method>
    ? Parameters<A[ActionName]>
    : unknown[]
  after: (
    callback: A extends Record<ActionName, _Method>
      ? (resolvedReturn: Awaited<ReturnType<A[ActionName]>>) => void
      : () => void,
  ) => void
  onError: (callback: (error: unknown) => void) => void
}

/** @internal */
export type StoreOnActionListenerContext<
  Id extends string,
  S extends StateTree,
  G,
  A,
> = _ActionsTree extends A
  ? _StoreOnActionListenerContext<StoreGeneric, string, _ActionsTree>
  : {
      [Name in keyof A]: Name extends string
        ? _StoreOnActionListenerContext<Store<Id, S, G, A>, Name, A>
        : never
    }[keyof A]

/** `$onAction` 回调 */
export type StoreOnActionListener<
  Id extends string,
  S extends StateTree,
  G,
  A,
> = (
  context: StoreOnActionListenerContext<
    Id,
    S,
    G,
    {} extends A ? _ActionsTree : A
  >,
) => void

/** store 实例的基础属性 */
export interface StoreProperties<Id extends string> {
  /** store 唯一 ID */
  $id: Id
  /** @internal 所属 pinia */
  _p: Pinia
}

/** @internal */
export type _StoreWithGetters_Readonly<G> = {
  readonly [K in keyof G as G[K] extends (...args: any[]) => any
    ? K
    : ComputedRef extends G[K]
      ? K
      : never]: G[K] extends (...args: any[]) => infer R
    ? R
    : UnwrapRef<G[K]>
}

/** @internal */
export type _StoreWithGetters_Writable<G> = {
  [K in keyof G as G[K] extends WritableComputedRef<any> ? K : never]: G[K] extends Readonly<
    WritableComputedRef<infer R>
  >
    ? R
    : never
}

/** @internal */
export type _StoreWithGetters<G> = _StoreWithGetters_Readonly<G> &
  _StoreWithGetters_Writable<G>

/** store 内置方法与属性 */
export interface _StoreWithState<Id extends string, S extends StateTree, G, A>
  extends StoreProperties<Id> {
  /** 当前状态。整体赋值等价于 `$patch(state => Object.assign(state, next))` */
  $state: UnwrapRef<S> & PiniaCustomStateProperties<S>

  /** 合并对象或通过函数同步修改状态 */
  $patch(partialState: _DeepPartial<UnwrapRef<S>>): void
  $patch<F extends (state: UnwrapRef<S>) => any>(
    stateMutator: ReturnType<F> extends Promise<any> ? never : F,
  ): void

  /** 仅 options store 支持：重新执行 state() 并写入 */
  $reset(): void

  /**
   * 订阅状态变化。组件内注册时，除非 detached 为 true，组件卸载会自动退订。
   * 返回手动退订函数。
   */
  $subscribe(
    callback: SubscriptionCallback<S>,
    options?: {
      detached?: boolean
    } & WatchOptions,
  ): () => void

  /**
   * 订阅所有 action 的调用。组件内注册时，除非 detached 为 true，组件卸载会自动退订。
   * 返回手动退订函数。
   */
  $onAction(
    callback: StoreOnActionListener<Id, S, G, A>,
    detached?: boolean,
  ): () => void

  /** 停止 store 的 effect scope、退订并从 pinia 中移除；不删除根 state */
  $dispose(): void
}

/** @internal */
export type _UnwrapAll<SS> = {
  [K in keyof SS]: UnwrapRef<SS[K]>
}

/** @internal */
export type _ExtractStateFromSetupStore_Keys<SS> = keyof {
  [K in keyof SS as SS[K] extends _Method | ComputedRef ? never : K]: any
}

/** @internal */
export type _ExtractActionsFromSetupStore_Keys<SS> = keyof {
  [K in keyof SS as SS[K] extends _Method ? K : never]: any
}

/** @internal */
export type _ExtractGettersFromSetupStore_Keys<SS> = keyof {
  [K in keyof SS as SS[K] extends ComputedRef ? K : never]: any
}

/** @internal */
export type _ExtractStateFromSetupStore<SS> = SS extends undefined | void
  ? {}
  : Pick<SS, _ExtractStateFromSetupStore_Keys<SS>>

/** @internal */
export type _ExtractActionsFromSetupStore<SS> = SS extends undefined | void
  ? {}
  : Pick<SS, _ExtractActionsFromSetupStore_Keys<SS>>

/** @internal */
export type _ExtractGettersFromSetupStore<SS> = SS extends undefined | void
  ? {}
  : Pick<SS, _ExtractGettersFromSetupStore_Keys<SS>>

/** @internal */
export type _GettersTree<S extends StateTree> = Record<
  string,
  | ((
      state: UnwrapRef<S> & UnwrapRef<PiniaCustomStateProperties<S>>,
    ) => any)
  | (() => any)
>

/** 完整 store 类型 */
export type Store<
  Id extends string = string,
  S extends StateTree = {},
  G = {},
  A = {},
> = _StoreWithState<Id, S, G, A> &
  UnwrapRef<S> &
  _StoreWithGetters<G> &
  (_ActionsTree extends A ? {} : A) &
  PiniaCustomProperties<Id, S, G, A> &
  PiniaCustomStateProperties<S>

/** 类型宽松的 store，适合通用工具 */
export type StoreGeneric = Store<
  string,
  StateTree,
  _GettersTree<StateTree>,
  _ActionsTree
>

/** `defineStore()` 返回值 */
export interface StoreDefinition<
  Id extends string = string,
  S extends StateTree = StateTree,
  G = _GettersTree<S>,
  A = _ActionsTree,
> {
  (pinia?: Pinia | null): Store<Id, S, G, A>
  $id: Id
  /** @internal 最近一次创建该 store 的 pinia */
  _pinia?: Pinia
}

/** 可通过声明合并扩展的 store 自定义属性 */
export interface PiniaCustomProperties<
  _Id extends string = string,
  _S extends StateTree = StateTree,
  _G = _GettersTree<_S>,
  _A = _ActionsTree,
> {}

/** 可通过声明合并扩展的 `$state` 属性 */
export interface PiniaCustomStateProperties<_S extends StateTree = StateTree> {}

/** @internal */
export interface DefineStoreOptionsBase<_S extends StateTree, _Store> {}

/** options store 的配置 */
export interface DefineStoreOptions<
  Id extends string = string,
  S extends StateTree = {},
  G = _GettersTree<S>,
  A = {},
> extends DefineStoreOptionsBase<S, Store<Id, S, G, A>> {
  /** 创建初始状态，必须是返回新对象的纯函数 */
  state?: () => S

  /** 基于 state / 其他 getter / this 的派生值 */
  getters?: G &
    ThisType<
      UnwrapRef<S> & _StoreWithGetters<G> & PiniaCustomProperties<Id, S, G, A>
    > &
    _GettersTree<S>

  /** 可读写 state、调用其他 action 的方法 */
  actions?: A &
    ThisType<
      A &
        UnwrapRef<S> &
        _StoreWithState<Id, S, G, A> &
        _StoreWithGetters<G> &
        PiniaCustomProperties<Id, S, G, A>
    >

  /** SSR / 持久化恢复后对 state 的自定义处理 */
  hydrate?(storeState: UnwrapRef<S>, initialState: UnwrapRef<S>): void
}

/** setup store 的额外选项 */
export interface DefineSetupStoreOptions<
  Id extends string = string,
  S extends StateTree = {},
  G = _GettersTree<S>,
  A = {},
> extends DefineStoreOptionsBase<S, Store<Id, S, G, A>> {
  /** 由 useStore() 自动填充，一般不需要手动传入 */
  actions?: A
}

/** 插件拿到的 defineStore 配置（actions 始终已填充） */
export interface DefineStoreOptionsInPlugin<
  Id extends string = string,
  S extends StateTree = {},
  G = _GettersTree<S>,
  A = {},
> extends Omit<DefineStoreOptions<Id, S, G, A>, 'id' | 'actions'> {
  actions: A
}

/** Pinia 实例 */
export interface Pinia {
  install(app: App): void
  /** 所有 store 共用的根状态 */
  state: Ref<Record<string, StateTree>>
  /** 注册插件 */
  use(plugin: PiniaPlugin): Pinia
  /** @internal 已安装的插件 */
  _p: PiniaPlugin[]
  /** @internal 已安装的应用 */
  _a: App | null
  /** @internal store 所属的 effect scope */
  _e: EffectScope
  /** @internal 已创建的 store 注册表 */
  _s: Map<string, StoreGeneric>
  /** @internal 尚未安装到应用的插件 */
  _pendingPlugins: PiniaPlugin[]
}

/** 插件上下文 */
export interface PiniaPluginContext<
  Id extends string = string,
  S extends StateTree = StateTree,
  G = _GettersTree<S>,
  A = _ActionsTree,
> {
  pinia: Pinia
  app: App | null
  store: Store<Id, S, G, A>
  options: DefineStoreOptionsInPlugin<Id, S, G, A>
}

/** store 插件：可以返回要合并进 store 的扩展属性 */
export interface PiniaPlugin {
  (
    context: PiniaPluginContext,
  ): Partial<PiniaCustomProperties & PiniaCustomStateProperties> | void
}

/** setup store 中包装自定义 action 的辅助函数 */
export interface SetupStoreHelpers {
  /**
   * 把一个函数登记为 action，使其也能被 `$onAction` 观测。
   * 只在 setup store 中需要；普通返回的函数会自动包装。
   */
  action: <Fn extends _Method>(fn: Fn, name?: string) => Fn
}

/** setup store 定义 */
export interface SetupStoreDefinition<Id extends string, SS>
  extends StoreDefinition<
    Id,
    _ExtractStateFromSetupStore<SS>,
    _ExtractGettersFromSetupStore<SS>,
    _ExtractActionsFromSetupStore<SS>
  > {}

/** 把 store 状态提取为 state */
export type StoreState<SS> = SS extends Store<
  string,
  infer S,
  _GettersTree<StateTree>,
  _ActionsTree
>
  ? UnwrapRef<S>
  : _ExtractStateFromSetupStore<SS>

/** 提取 getter 值 */
export type StoreGetters<SS> = SS extends Store<
  string,
  StateTree,
  infer G,
  _ActionsTree
>
  ? _StoreWithGetters<G>
  : _ExtractGettersFromSetupStore<SS>

/** 提取 action */
export type StoreActions<SS> = SS extends Store<
  string,
  StateTree,
  _GettersTree<StateTree>,
  infer A
>
  ? A
  : _ExtractActionsFromSetupStore<SS>

/** @internal */
type _IfEquals<X, Y, A = true, B = false> = (
  <T>() => T extends X ? 1 : 2
) extends <T>() => T extends Y ? 1 : 2
  ? A
  : B

/** @internal */
type _IsReadonly<T, K extends keyof T> = _IfEquals<
  { [P in K]: T[P] },
  { -readonly [P in K]: T[P] },
  false,
  true
>

/** @internal */
type _ToComputedRefs<SS> = {
  [K in keyof SS]: true extends _IsReadonly<SS, K>
    ? ComputedRef<SS[K]>
    : WritableComputedRef<SS[K]>
}

/** @internal */
type _ToStateRefs<SS> = SS extends Store<
  string,
  infer UnwrappedState,
  _GettersTree<StateTree>,
  _ActionsTree
>
  ? UnwrappedState extends _UnwrapAll<Pick<infer State, infer Key>>
    ? { [K in Key]: ToRef<State[K]> }
    : ToRefs<UnwrappedState>
  : ToRefs<StoreState<SS>>

/** `storeToRefs()` 的返回类型 */
export type StoreToRefs<SS extends StoreGeneric> = SS extends unknown
  ? _ToStateRefs<SS> &
      ToRefs<PiniaCustomStateProperties<StoreState<SS>>> &
      _ToComputedRefs<StoreGetters<SS>>
  : never
