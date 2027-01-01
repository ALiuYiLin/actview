// ============================================================
// @actview/store — Pinia 风格状态管理
//   参考 Pinia 4 的 store 创建、插件、patch / reset / subscribe /
//   onAction 语义，通过 ActView 的 Context 注入应用级 pinia。
// ============================================================

import {
  computed,
  createContext,
  effectScope,
  getCurrentScope,
  isReactive,
  isRef,
  markRaw,
  nextTick,
  onScopeDispose,
  reactive,
  ref,
  toRaw,
  toRef,
  toRefs,
  useContext,
  watch,
} from 'actview'
import type {
  App,
  EffectScope,
  Ref,
  WatchOptions,
} from 'actview'
import { MutationType } from './types'
import type {
  DefineSetupStoreOptions,
  DefineStoreOptions,
  DefineStoreOptionsInPlugin,
  Pinia,
  PiniaPlugin,
  PiniaPluginContext,
  SetupStoreDefinition,
  SetupStoreHelpers,
  StateTree,
  StoreDefinition,
  StoreGeneric,
  StoreToRefs,
  SubscriptionCallback,
  _DeepPartial,
  _ExtractActionsFromSetupStore,
  _ExtractGettersFromSetupStore,
  _ExtractStateFromSetupStore,
  _GettersTree,
} from './types'

// ============================================================
// Pinia 实例与 active pinia
// ============================================================

/** 应用级 pinia 的 Context 键；`app.use(pinia)` 会写入它 */
export const piniaContext = createContext<Pinia | undefined>(undefined)

/** Pinia 的 Vue 注入键名称兼容别名 */
export const piniaSymbol = piniaContext

let activePinia: Pinia | undefined
let defaultPinia: Pinia | undefined

/** 获取当前活动的 pinia（可能来自 app.use 或 setActivePinia） */
export function getActivePinia(): Pinia | undefined {
  return activePinia
}

/** 设置全局活动的 pinia；组件内 store 创建仍优先使用应用 Context */
export function setActivePinia(pinia: Pinia): Pinia
export function setActivePinia(pinia: undefined): undefined
export function setActivePinia(
  pinia: Pinia | undefined,
): Pinia | undefined
export function setActivePinia(
  pinia: Pinia | undefined,
): Pinia | undefined {
  activePinia = pinia
  return pinia
}

/** 创建 pinia 实例 */
export function createPinia(): Pinia {
  const scope = effectScope(true)
  const state = scope.run(
    () => ref<Record<string, StateTree>>({}) as Ref<Record<string, StateTree>>,
  )!
  const pendingPlugins: PiniaPlugin[] = []

  const pinia: Pinia = {
    install(app: App) {
      setActivePinia(pinia)
      pinia._a = app
      app.setContext(piniaContext, pinia)
      if (pendingPlugins.length > 0) {
        pinia._p.push(...pendingPlugins)
        pendingPlugins.length = 0
      }
    },
    use(plugin: PiniaPlugin) {
      if (typeof plugin !== 'function') {
        throw new Error('[actview/store] pinia.use 需要一个函数插件')
      }
      if (pinia._a) pinia._p.push(plugin)
      else pendingPlugins.push(plugin)
      return pinia
    },
    state,
    _p: [],
    _a: null,
    _e: scope,
    _s: new Map(),
    _pendingPlugins: pendingPlugins,
  }

  return markRaw(pinia) as Pinia
}

/**
 * 销毁 pinia：停止其 effect scope，清空 store / state / 插件。
 * 销毁后不能再创建该 pinia 下的 store。
 */
export function disposePinia(pinia: Pinia): void {
  pinia._e.stop()
  pinia._s.clear()
  pinia._p.splice(0)
  pinia._pendingPlugins.splice(0)
  pinia.state.value = {}
  pinia._a = null
}

function ensureDefaultPinia(): Pinia {
  if (!defaultPinia || !defaultPinia._e.active) {
    defaultPinia = createPinia()
  }
  setActivePinia(defaultPinia)
  return defaultPinia
}

function resolvePinia(pinia?: Pinia | null): Pinia {
  if (pinia) {
    setActivePinia(pinia)
    return pinia
  }

  // 应用级 Context 优先：同一进程中多个 App 可以各自持有独立的 pinia。
  const injected = useContext(piniaContext)
  if (injected) {
    setActivePinia(injected)
    return injected
  }

  const active = getActivePinia()
  if (active) return active

  // 兼容旧版 @actview/store：未 createPinia / app.use 时也能直接 useStore()。
  return ensureDefaultPinia()
}

// ============================================================
// 通用工具
// ============================================================

const skipHydrateSymbol = Symbol('actview:skipHydrate')

/** 让 setup store 中的某个对象跳过 SSR / 持久化状态恢复 */
export function skipHydrate<T>(obj: T): T {
  if (obj && typeof obj === 'object') {
    Object.defineProperty(obj, skipHydrateSymbol, {})
  }
  return obj
}

/** 判断对象是否应该参与状态恢复 */
export function shouldHydrate(obj: any): boolean {
  return (
    !obj ||
    typeof obj !== 'object' ||
    !Object.hasOwn(obj, skipHydrateSymbol)
  )
}

function isPlainObject(value: any): value is Record<string, any> {
  if (!value || typeof value !== 'object') return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

/** ActView 的 computed 也是 ref，用内部字段与普通 ref 区分 */
function isComputed(value: any): boolean {
  return (
    isRef(value) &&
    typeof (value as any).fn === 'function' &&
    (value as any).dep != null
  )
}

function mergeReactiveObjects<T extends Record<string, any>>(
  target: T,
  patchToApply: Record<string, any>,
): T {
  if (target instanceof Map && patchToApply instanceof Map) {
    patchToApply.forEach((value, key) => target.set(key, value))
  } else if (target instanceof Set && patchToApply instanceof Set) {
    patchToApply.forEach((value) => target.add(value))
  }

  for (const key in patchToApply) {
    if (!Object.hasOwn(patchToApply, key)) continue
    const subPatch = patchToApply[key]
    const targetValue = (target as any)[key]
    if (
      isPlainObject(targetValue) &&
      isPlainObject(subPatch) &&
      Object.hasOwn(target, key) &&
      !isRef(subPatch) &&
      !isReactive(subPatch)
    ) {
      ;(target as any)[key] = mergeReactiveObjects(
        targetValue,
        subPatch,
      )
    } else {
      ;(target as any)[key] = subPatch
    }
  }

  return target
}

const noop = () => {}

function addSubscription<T>(
  subscriptions: Set<T>,
  callback: T,
  detached?: boolean,
  onCleanup: () => void = noop,
): () => void {
  subscriptions.add(callback)
  const removeSubscription = () => {
    if (subscriptions.delete(callback)) onCleanup()
  }
  if (!detached && getCurrentScope()) {
    onScopeDispose(removeSubscription)
  }
  return removeSubscription
}

function triggerSubscriptions<T>(
  subscriptions: Set<T>,
  ...args: any[]
): void {
  subscriptions.forEach((callback) => {
    ;(callback as (...callbackArgs: any[]) => void)(...args)
  })
}

/**
 * 把 store 的 state / getter 提取为 refs，忽略 actions 与内置方法。
 * 解构后仍保留响应式，也可以写回 store。
 */
export function storeToRefs<SS extends StoreGeneric>(
  store: SS,
): StoreToRefs<SS> {
  const rawStore = toRaw(store) as Record<string, any>
  const refs: Record<string, any> = {}

  for (const key in rawStore) {
    const value = rawStore[key]
    if (isComputed(value)) {
      refs[key] = computed({
        get: () => (store as any)[key],
        set: (next: any) => {
          ;(store as any)[key] = next
        },
      })
    } else if (isRef(value) || isReactive(value)) {
      refs[key] = toRef(store as any, key)
    }
  }

  return refs as StoreToRefs<SS>
}

// ============================================================
// 旧版 @actview/store API（兼容层）
// ============================================================

export interface StoreContext {
  id: string
  state: any
}

export type StorePlugin = (ctx: StoreContext) => void

const legacyPlugins: StorePlugin[] = []

/**
 * 注册全局 store 插件：之后创建的 store 都会调用。
 * 这是旧版 @actview/store 的接口；新代码建议使用 `pinia.use()`。
 */
export function applyPlugin(plugin: StorePlugin): void {
  if (typeof plugin !== 'function') {
    throw new Error('[actview/store] applyPlugin 需要一个函数')
  }
  legacyPlugins.push(plugin)
}

/** 旧版重置接口：销毁 active pinia 中的 store 并删除其状态，下次 useStore 会重新 setup */
export function resetStore(id: string): void {
  const pinia = getActivePinia()
  const store = pinia?._s.get(id)
  if (!pinia || !store) return
  store.$dispose()
  delete pinia.state.value[id]
}

/** 旧版重置接口：重置 active pinia 中的全部 store */
export function resetAllStores(): void {
  const pinia = getActivePinia()
  if (!pinia) return
  for (const id of [...pinia._s.keys()]) {
    resetStore(id)
  }
}

/** 旧版调试接口：active pinia 中已创建的 store id */
export function getActiveStoreIds(): string[] {
  const pinia = getActivePinia()
  return pinia ? [...pinia._s.keys()] : []
}

/** 旧版调试接口：获取 active pinia 中已创建的 store 实例包装 */
export function getStore(id: string): StoreContext | undefined {
  const store = getActivePinia()?._s.get(id)
  return store ? { id, state: store } : undefined
}

// ============================================================
// store 创建
// ============================================================

type ActionListener = (context: {
  args: any[]
  name: string
  store: any
  after: (callback: (result: any) => void) => void
  onError: (callback: (error: unknown) => void) => void
}) => void

type SubscribeOptions = {
  detached?: boolean
} & WatchOptions

interface ActionMeta {
  name: string
}

/** 已包装 action 的元数据；防止 action helper 返回的函数被重复包装 */
const actionMeta = new WeakMap<Function, ActionMeta>()

function createSetupStore(
  id: string,
  setup: (helpers: SetupStoreHelpers) => any,
  options: any,
  pinia: Pinia,
  isOptionsStore: boolean,
): any {
  if (!pinia._e.active) {
    throw new Error(`[actview/store] pinia 已销毁，无法创建 store "${id}"`)
  }

  const optionsForPlugin = Object.assign(
    { actions: {} },
    options,
  ) as DefineStoreOptionsInPlugin
  const initialState = pinia.state.value[id] as StateTree | undefined

  if (!isOptionsStore && !initialState) {
    pinia.state.value[id] = {}
  }

  let scope: EffectScope | undefined
  const subscriptions = new Set<SubscriptionCallback<any>>()
  const actionSubscriptions = new Set<ActionListener>()
  let isListening = false
  let isSyncListening = false
  let activeListener: symbol | undefined

  function $patch(
    partialStateOrMutator:
      | _DeepPartial<StateTree>
      | ((state: StateTree) => any),
  ): void {
    let subscriptionMutation: any
    isListening = isSyncListening = false

    if (typeof partialStateOrMutator === 'function') {
      partialStateOrMutator(pinia.state.value[id])
      subscriptionMutation = {
        type: MutationType.patchFunction,
        storeId: id,
        events: undefined,
      }
    } else {
      mergeReactiveObjects(
        pinia.state.value[id] as StateTree,
        partialStateOrMutator as Record<string, any>,
      )
      subscriptionMutation = {
        type: MutationType.patchObject,
        payload: partialStateOrMutator,
        storeId: id,
        events: undefined,
      }
    }

    const myListenerId = (activeListener = Symbol())
    nextTick().then(() => {
      if (activeListener === myListenerId) isListening = true
    })
    isSyncListening = true
    triggerSubscriptions(
      subscriptions,
      subscriptionMutation,
      pinia.state.value[id],
    )
  }

  const $reset = isOptionsStore
    ? function $reset(this: any) {
        const stateFactory = options?.state
        const newState =
          typeof stateFactory === 'function' ? stateFactory() : {}
        this.$patch((state: StateTree) => {
          Object.assign(state, newState)
        })
      }
    : function $reset() {
        throw new Error(
          `[actview/store] Store "${id}" is built using the setup syntax and does not implement $reset().`,
        )
      }

  function $dispose(): void {
    scope?.stop()
    subscriptions.clear()
    actionSubscriptions.clear()
    pinia._s.delete(id)
  }

  /**
   * 包装 action：触发 $onAction 订阅、维护 active pinia、
   * 并处理同步返回 / Promise 的 after 与 onError。
   */
  function wrapAction<Fn extends (...args: any[]) => any>(
    fn: Fn,
    name = '',
  ): Fn {
    if (actionMeta.has(fn)) {
      const existing = actionMeta.get(fn)!
      if (!existing.name && name) existing.name = name
      return fn
    }

    const wrappedAction = function (
      this: any,
      ...args: any[]
    ): any {
      setActivePinia(pinia)
      const afterCallbackSet = new Set<(result: any) => void>()
      const onErrorCallbackSet = new Set<(error: unknown) => void>()

      function after(callback: (result: any) => void): void {
        afterCallbackSet.add(callback)
      }

      function onError(callback: (error: unknown) => void): void {
        onErrorCallbackSet.add(callback)
      }

      triggerSubscriptions(actionSubscriptions, {
        args,
        name: actionMeta.get(wrappedAction)?.name ?? name,
        store,
        after,
        onError,
      })

      let ret: any
      try {
        ret = fn.apply(
          this && this.$id === id ? this : store,
          args,
        )
      } catch (error) {
        triggerSubscriptions(onErrorCallbackSet, error)
        throw error
      }

      if (ret && typeof ret.then === 'function') {
        return ret.then(
          (value: any) => {
            triggerSubscriptions(afterCallbackSet, value)
            return value
          },
          (error: unknown) => {
            triggerSubscriptions(onErrorCallbackSet, error)
            return Promise.reject(error)
          },
        )
      }

      triggerSubscriptions(afterCallbackSet, ret)
      return ret
    } as Fn

    actionMeta.set(wrappedAction, { name })
    return wrappedAction
  }

  const partialStore: Record<string, any> = {
    _p: pinia,
    $id: id,
    $onAction(
      callback: ActionListener,
      detached?: boolean,
    ): () => void {
      return addSubscription(
        actionSubscriptions,
        callback,
        detached,
      )
    },
    $patch,
    $reset,
    $subscribe(
      callback: SubscriptionCallback<any>,
      subscribeOptions: SubscribeOptions = {},
    ): () => void {
      if (subscriptions.has(callback)) return noop

      const { detached, ...watchOptions } = subscribeOptions
      let stopWatcher: (() => void) | undefined
      const removeSubscription = addSubscription(
        subscriptions,
        callback,
        detached,
        () => {
          stopWatcher?.()
        },
      )

      stopWatcher = scope?.run(() =>
        watch(
          () => pinia.state.value[id],
          (state: any) => {
            const shouldNotify =
              watchOptions.flush === 'sync'
                ? isSyncListening
                : isListening
            if (!shouldNotify) return
            callback(
              {
                type: MutationType.direct,
                storeId: id,
                events: undefined,
              },
              state,
            )
          },
          {
            deep: true,
            ...watchOptions,
          },
        ),
      )

      return removeSubscription
    },
    $dispose,
  }

  Object.defineProperty(partialStore, '$state', {
    configurable: true,
    enumerable: false,
    get: () => pinia.state.value[id],
    set: (state: StateTree) => {
      $patch((currentState: StateTree) => {
        Object.assign(currentState, state)
      })
    },
  })

  const store: any = reactive(partialStore)
  pinia._s.set(id, store)

  let setupStore: Record<string, any>
  try {
    setupStore = pinia._e.run(() => {
      scope = effectScope()
      return scope.run(() =>
        setup({
          action: (fn, name) => wrapAction(fn, name),
        }),
      )
    }) as Record<string, any>

    if (!setupStore || typeof setupStore !== 'object') {
      throw new Error(
        `[actview/store] Store "${id}" 的 setup 必须返回一个对象`,
      )
    }

    for (const key in setupStore) {
      const prop = setupStore[key]

      if ((isRef(prop) && !isComputed(prop)) || isReactive(prop)) {
        // setup store 的 ref / reactive 才是 state；computed 属于 getter。
        if (!isOptionsStore) {
          if (initialState && shouldHydrate(prop)) {
            if (isRef(prop)) {
              ;(prop as Ref<any>).value = (initialState as any)[key]
            } else {
              if (prop instanceof Map || prop instanceof Set) {
                prop.clear()
              }
              mergeReactiveObjects(
                prop as Record<string, any>,
                (initialState as any)[key] ?? {},
              )
            }
          }
          ;(pinia.state.value[id] as StateTree)[key] = prop
        }
      } else if (typeof prop === 'function') {
        setupStore[key] = wrapAction(prop, key)
        ;(optionsForPlugin.actions as Record<string, any>)[key] = prop
      }
    }
  } catch (error) {
    scope?.stop()
    pinia._s.delete(id)
    throw error
  }

  Object.assign(store, setupStore)
  Object.assign(toRaw(store) as any, setupStore)

  // Pinia 插件（未安装到 app 前注册的插件也允许提前生效，
  // 以便 setActivePinia + useStore 的测试场景）。
  const plugins = pinia._a
    ? pinia._p
    : [...pinia._p, ...pinia._pendingPlugins]
  for (const extender of plugins) {
    const extensions = scope?.run(() =>
      extender({
        store,
        app: pinia._a,
        pinia,
        options: optionsForPlugin,
      } as PiniaPluginContext),
    )
    if (extensions) Object.assign(store, extensions)
  }

  // 旧版全局插件（applyPlugin）在 store 创建完成时调用。
  for (const plugin of legacyPlugins) {
    scope?.run(() => {
      plugin({ id, state: store })
    })
  }

  if (
    initialState &&
    isOptionsStore &&
    typeof options?.hydrate === 'function'
  ) {
    options.hydrate(store.$state, initialState)
  }

  isListening = true
  isSyncListening = true
  return store
}

function createOptionsStore(
  id: string,
  options: DefineStoreOptions,
  pinia: Pinia,
): any {
  const { state, actions, getters } = options
  const initialState = pinia.state.value[id]

  function setup(): any {
    if (!initialState) {
      pinia.state.value[id] = state ? state() : {}
    }

    const localState = toRefs(
      pinia.state.value[id] as Record<string, any>,
    ) as Record<string, any>
    const computedGetters: Record<string, any> = {}

    for (const name of Object.keys(getters || {})) {
      computedGetters[name] = markRaw(
        computed(() => {
          setActivePinia(pinia)
          // getter 在执行时读取 store，支持 this / 其他 getter / action。
          const currentStore = pinia._s.get(id)
          return (getters as any)[name].call(currentStore, currentStore)
        }),
      )
    }

    return Object.assign(localState, actions, computedGetters)
  }

  return createSetupStore(id, setup, options, pinia, true)
}

// ============================================================
// defineStore
// ============================================================

/**
 * 定义 options store：
 * `defineStore('counter', { state, getters, actions })`
 */
export function defineStore<
  Id extends string,
  S extends StateTree = {},
  G extends _GettersTree<S> = {},
  A = {},
>(
  id: Id,
  options: Omit<DefineStoreOptions<Id, S, G, A>, 'id'>,
): StoreDefinition<Id, S, G, A>

/**
 * 定义 setup store：
 * `defineStore('counter', () => { const count = ref(0); return { count } })`
 */
export function defineStore<Id extends string, SS>(
  id: Id,
  storeSetup: (helpers: SetupStoreHelpers) => SS,
  options?: DefineSetupStoreOptions<
    Id,
    _ExtractStateFromSetupStore<SS>,
    _ExtractGettersFromSetupStore<SS>,
    _ExtractActionsFromSetupStore<SS>
  >,
): SetupStoreDefinition<Id, SS>

export function defineStore(
  id: string,
  setup: any,
  setupOptions?: any,
): any {
  if (typeof id !== 'string' || !id) {
    throw new Error('[actview/store] defineStore 需要一个非空字符串 id')
  }

  const isSetupStore = typeof setup === 'function'
  const options = isSetupStore ? setupOptions : setup
  if (!isSetupStore && (!options || typeof options !== 'object')) {
    throw new Error(
      `[actview/store] Store "${id}" 需要 setup 函数或 options 对象`,
    )
  }

  const useStore: any = (pinia?: Pinia | null) => {
    const resolved = resolvePinia(pinia)

    if (!resolved._e.active) {
      throw new Error(
        `[actview/store] pinia 已销毁，无法创建 store "${id}"`,
      )
    }

    if (!resolved._s.has(id)) {
      if (isSetupStore) {
        createSetupStore(id, setup, options ?? {}, resolved, false)
      } else {
        createOptionsStore(id, options, resolved)
      }
      useStore._pinia = resolved
    }

    return resolved._s.get(id)
  }

  useStore.$id = id
  return useStore
}
