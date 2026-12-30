import type { EffectScope } from '@actview/reactivity'
import type { VNode } from './vnode'

/**
 * 组件实例基础类型（getCurrentInstance 的返回类型）。
 * 仅描述组件运行时的稳定字段；ErrorBoundary/Suspense 等组件注册的内部字段
 * 见 internal-types.ts 的 InternalComponentInstance。
 */
export interface ComponentInstance {
  setup: (props: any) => () => any
  /** 实例唯一 id（DevTools 用；SSR 遍历序与客户端一致 → useId 两端相同） */
  id: number
  /** useId 实例级调用计数（无全局共享状态，并发/多根安全） */
  __idSeq?: { value: number }
  /** 组件名（DevTools 用） */
  name: string
  /** 普通对象 props：由父组件 patch 时更新值并手动调用 update() */
  props: any
  /** 父组件实例（provide/inject 链） */
  parent: ComponentInstance | null
  /** 注入表：未调用 provide 时共享父引用（零拷贝）；首次 provide 时 copy-on-write */
  injects: Record<PropertyKey, any>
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
  /** 组件 effect scope：setup 期间的 watch/computed/render effect 注册于此，卸载时统一停止 */
  scope: EffectScope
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
