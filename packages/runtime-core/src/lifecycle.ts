import { pauseTracking, resetTracking } from '@actview/reactivity'
import { queuePostFlushCb } from '@actview/reactivity'
import type { ComponentInstance } from './instance-types'
import { callWithAsyncErrorHandling } from './errorHandling'

// ============================================================
// 生命周期钩子 — setup / hook 与 render 使用独立上下文
//
//   currentInstance          ：setup / 生命周期 hook 执行期间
//   currentRenderingInstance ：组件 render 执行期间
//   getCurrentInstance()     ：返回两者之一（对齐 Vue）
//
//   生命周期 API 只使用 currentInstance，因此在 render 中调用
//   onMounted() 不会注册（并会告警），避免每次渲染重复 push hook。
// ============================================================

let currentInstance: ComponentInstance | null = null
let currentRenderingInstance: ComponentInstance | null = null

export function getCurrentInstance(): ComponentInstance | null {
  return currentInstance || currentRenderingInstance
}

/**
 * 设置 setup / hook 上下文的当前实例，返回恢复函数。
 * 同时切换组件 EffectScope：setup 和 hook 期间创建的 effect
 * 注册到所属组件 scope，卸载时统一停止。
 */
export function setCurrentInstance(
  instance: ComponentInstance | null,
): () => void {
  const prev = currentInstance
  if (prev) prev.scope?.off()
  currentInstance = instance
  if (instance) instance.scope?.on()
  return () => {
    if (instance) instance.scope?.off()
    currentInstance = prev
    if (prev) prev.scope?.on()
  }
}

/** 设置组件 render 上下文的当前实例，返回恢复函数 */
export function setCurrentRenderingInstance(
  instance: ComponentInstance | null,
): () => void {
  const prev = currentRenderingInstance
  currentRenderingInstance = instance
  return () => {
    currentRenderingInstance = prev
  }
}

// SSR setup 期间普通生命周期 hook 不注册（只允许 onServerPrefetch），
// 与 Vue 行为一致；由 server-renderer 在调用 setup 前后切换该状态。
export let isInSSRComponentSetup = false

export function setInSSRSetupState(state: boolean) {
  isInSSRComponentSetup = state
}

// ============================================================
// useId — 生成稳定的唯一 id（React useId 的可用场景）
//   客户端：基于组件实例自增 id + 实例级调用计数。
//   SSR：renderToString 分配遍历序 ssrInstance.id + 实例级 __idSeq，
//        与客户端 hydrate 遍历序一致 → 两端 id 相同。
// ============================================================

let useIdSeq = 0

/** 重置全局 useId 计数（兜底；实例级计数场景无需调用） */
export function resetIdState() {
  useIdSeq = 0
}

export function useId(): string {
  const instance = getCurrentInstance() as
    | (ComponentInstance & { __idSeq?: { value: number } })
    | null
  const base = instance?.id != null ? instance.id : 's'
  const seq = instance?.__idSeq ? ++instance.__idSeq.value : ++useIdSeq
  return `actview-id-${base}-${seq}`
}

// ============================================================
// Hook 注册与包装（对齐 Vue injectHook）
//   - 暂停依赖收集：hook 内的响应式读写不污染渲染 effect
//   - 设置 currentInstance：hook 内 getCurrentInstance()/useId()/
//     onScopeDispose() 等都指向 hook 所属组件
//   - callWithAsyncErrorHandling：同步异常和 Promise reject 都进入错误处理
// ============================================================

export type LifecycleHookType =
  | 'beforeMount'
  | 'mounted'
  | 'beforeUpdate'
  | 'updated'
  | 'beforeUnmount'
  | 'unmounted'
  | 'activated'
  | 'deactivated'
  | 'errorCaptured'
  | 'serverPrefetch'
  | 'renderTracked'
  | 'renderTriggered'

export type ErrorCapturedHook = (
  err: unknown,
  instance: ComponentInstance | null,
  info: string,
) => boolean | void

type Hook = (...args: any[]) => any
type HookTarget = ComponentInstance | null | undefined

export function injectHook(
  type: LifecycleHookType,
  hook: Hook,
  target: HookTarget = currentInstance,
  prepend = false,
): Function | undefined {
  if (target) {
    if (typeof hook !== 'function') {
      console.warn(`[actview] ${type} 钩子必须是一个函数`)
      return
    }
    const hooks = ((target as any)[type] || ((target as any)[type] = [])) as Hook[]
    const wrappedHook = (...args: any[]) => {
      pauseTracking()
      const reset = setCurrentInstance(target)
      try {
        return callWithAsyncErrorHandling(hook, target, type, args)
      } finally {
        reset()
        resetTracking()
      }
    }
    if (prepend) hooks.unshift(wrappedHook)
    else hooks.push(wrappedHook)
    return wrappedHook
  }

  console.warn(`[actview] ${type} 钩子只能在组件 setup 中调用`)
}

function createHook(type: LifecycleHookType) {
  return (hook: Hook, target?: HookTarget) => {
    // SSR setup 中普通生命周期 hook 是 no-op（serverPrefetch 除外）
    if (isInSSRComponentSetup && type !== 'serverPrefetch') return
    injectHook(type, hook, target === undefined ? currentInstance : target)
  }
}

export const onBeforeMount = createHook('beforeMount')
export const onMounted = createHook('mounted')
export const onBeforeUpdate = createHook('beforeUpdate')
export const onUpdated = createHook('updated')
export const onBeforeUnmount = createHook('beforeUnmount')
export const onUnmounted = createHook('unmounted')
export const onServerPrefetch = createHook('serverPrefetch')
export const onRenderTracked = createHook('renderTracked')
export const onRenderTriggered = createHook('renderTriggered')

/** KeepAlive 缓存组件被激活时触发（首次挂载后、每次从缓存恢复时） */
export function onActivated(hook: Hook, target?: HookTarget) {
  injectHook('activated', hook, target === undefined ? currentInstance : target)
}

/** KeepAlive 缓存组件被移入缓存（失活）时触发 */
export function onDeactivated(hook: Hook, target?: HookTarget) {
  injectHook('deactivated', hook, target === undefined ? currentInstance : target)
}

/** 捕获子组件错误：返回 false 阻止向上传播（对齐 Vue 语义） */
export function onErrorCaptured(hook: ErrorCapturedHook, target?: HookTarget) {
  injectHook('errorCaptured', hook as Hook, target === undefined ? currentInstance : target)
}

/**
 * 将 hook 数组放入 post-render 队列（当前渲染 flush 提交后执行）。
 * 用于 mounted / updated / unmounted / activated / deactivated。
 */
export function queuePostHooks(hooks: Function[] | undefined | null) {
  if (!hooks || !hooks.length) return
  for (const hook of hooks) {
    queuePostFlushCb(hook as () => void)
  }
}

// ============================================================
// provide / inject（setup 专属；render 期间 currentInstance 为空）
// ============================================================

/**
 * 提供注入值（顶层 API，需在组件 setup 中调用——与生命周期钩子一致）。
 * 子组件经 ctx.injects 读取；同名 key 覆盖继承值、新 key 添加。
 * 性能：未调用 provide 的组件共享父注入表（零拷贝），首次调用时
 * copy-on-write 浅拷贝成自己的副本，之后 O(1) 写入。
 */
export function provide(key: PropertyKey, value: any) {
  const instance = currentInstance
  if (!instance) {
    console.warn('[actview] provide 只能在组件 setup 中调用')
    return
  }
  if (
    instance.injects === instance.parent?.injects ||
    instance.injects === instance.appContext?.provides
  ) {
    instance.injects = { ...instance.injects }
  }
  instance.injects[key] = value
}

/**
 * 读取当前组件的注入表（provide/inject）。
 *   useInjects()          → 整个注入表
 *   useInjects('theme')   → 注入值（未提供返回 undefined）
 * 只能在组件 setup 中调用；响应式需求提供/注入 ref 值。
 */
export function useInjects(key?: PropertyKey): any {
  const instance = currentInstance
  if (!instance) {
    console.warn('[actview] useInjects 只能在组件 setup 中调用')
    return key ? undefined : {}
  }
  return key ? instance.injects[key] : instance.injects
}
