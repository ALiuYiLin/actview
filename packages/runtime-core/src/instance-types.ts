import type { EffectScope, Ref } from '@actview/reactivity'
import type { VNode, InternalVNode } from './vnode'
import type { Context } from './context'

/** 组件可见的 Context 值表；Context 对象本身即键 */
export type ComponentContextValues = Map<Context<any>, unknown>

/**
 * 根节点属性透传白名单：
 *  - string[]：仅透传这些属性；支持尾部 `*` 前缀匹配（如 `data-v-*`）
 *  - false：关闭自动透传
 */
export type InheritAttrs = false | readonly string[]

/** 应用级配置（由 App.config 持有，通过 App.setConfig 配置） */
export interface AppConfig {
  /** 应用级未捕获错误处理器；未设置时沿用运行时默认错误处理 */
  errorHandler?: (
    err: unknown,
    instance: ComponentInstance | null | undefined,
    info: string,
  ) => void
  /**
   * 自动合并到组件唯一根节点的属性白名单。
   * 默认 ['class', 'style', 'data-v-*']；设为 false 可关闭。
   */
  inheritAttrs?: InheritAttrs
}

/** 应用上下文：根组件及其所有后代共享 */
export interface AppContext {
  config: AppConfig
  /** 应用级 Context 值表（根组件挂载时作为初始层） */
  contextValues: ComponentContextValues
}

/** Suspense 注册上下文 */
export interface SuspenseContext {
  register(): void
  resolve(): void
}

/**
 * 组件 setup 阶段共享状态（客户端组件实例与 SSR 伪实例共用）。
 * 不含客户端专属的 render effect / update / unmount / 容器等字段。
 */
export interface ComponentSetupState {
  /** 实例唯一 id（DevTools 用；SSR 遍历序与客户端一致 → useId 两端相同） */
  id: number
  /** useId 实例级调用计数（无全局共享状态，并发/多根安全） */
  __idSeq?: { value: number }
  /** 组件名（DevTools 用） */
  name: string
  /** 普通对象 props：由父组件 patch 时更新值并手动调用 update() */
  props: any
  /** 父组件实例（组件树链） */
  parent: ComponentInstance | null
  /** 应用上下文：根组件及其后代共享 */
  appContext?: AppContext | null
  /** 当前组件可见的 Context 值表；Provider 写入时按需复制 */
  contextValues: ComponentContextValues
  /** 组件 effect scope；SSR setup 状态为 null */
  scope: EffectScope | null
  /** 生命周期钩子数组（setup 执行期间注册） */
  beforeMount: (() => void)[]
  mounted: (() => void)[]
  beforeUpdate: (() => void)[]
  updated: (() => void)[]
  beforeUnmount: (() => void)[]
  unmounted: (() => void)[]
  activated: (() => void)[]
  deactivated: (() => void)[]
  errorCaptured: ((err: any, instance: any, info: string) => boolean | void)[]
  serverPrefetch: (() => Promise<any> | any)[]
  renderTracked: ((e: any) => void)[]
  renderTriggered: ((e: any) => void)[]
}

/**
 * 客户端组件实例基础类型（getCurrentInstance 的返回类型）。
 * ErrorBoundary/Suspense 等运行时字段见 InternalComponentInstance。
 */
export interface ComponentInstance extends ComponentSetupState {
  setup: (props: any) => () => any
  render: () => any
  subTree: VNode | null
  update: () => void
  unmount: () => void
  /** 是否已完成首次挂载（区分 mounted / updated） */
  isMounted: boolean
  /** 挂载容器（keep-alive 恢复 DOM 时使用） */
  container: any
  /** 实例 effect 是否仍存活（被卸载后 false；缓存复用判断用） */
  isActive: () => boolean
  /** 客户端组件 scope：setup 期间的 watch/computed/render effect 注册于此，卸载时统一停止 */
  scope: EffectScope
}

/** 运行时组件实例：在公共 ComponentInstance 形状上补充内部字段 */
export interface InternalComponentInstance extends ComponentInstance {
  subTree: InternalVNode | null
  parent: InternalComponentInstance | null
  props: Record<string, any>
  /** ErrorBoundary 注册的错误 ref */
  errorRef?: Ref<unknown>
  /** Suspense 注册的上下文 */
  suspenseCtx?: SuspenseContext
}
