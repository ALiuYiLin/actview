import { pauseTracking, resetTracking, type EffectScope } from '@actview/reactivity'
import {
  setCurrentInstance,
  setCurrentRenderingInstance,
  setInSSRSetupState,
} from './lifecycle'
import type {
  AppContext,
  ComponentInstance,
  ComponentSetupState,
} from './instance-types'

/**
 * 组件 props 预处理：key/ref 是 VNode 保留字段，不进入组件 props。
 * 客户端在结果上套 shallowReactive，SSR 直接使用普通对象。
 */
export function createComponentProps(
  props: Record<string, any> | null | undefined,
): Record<string, any> {
  const rawProps = { ...(props ?? {}) }
  delete rawProps.key
  delete rawProps.ref
  return rawProps
}

export interface ComponentSetupStateOptions {
  id: number
  props: any
  parent?: ComponentInstance | null
  appContext?: AppContext | null
  injects?: Record<PropertyKey, any>
  scope?: EffectScope | null
  name?: string
  __idSeq?: { value: number }
}

/** 创建客户端/SSR 共享的组件 setup 状态骨架 */
export function createComponentSetupState(
  options: ComponentSetupStateOptions,
): ComponentSetupState {
  return {
    id: options.id,
    __idSeq: options.__idSeq ?? { value: 0 },
    name: options.name ?? 'Anonymous',
    props: options.props,
    parent: options.parent ?? null,
    appContext: options.appContext ?? null,
    injects: options.injects ?? options.parent?.injects ?? {},
    scope: options.scope ?? null,
    beforeMount: [],
    mounted: [],
    beforeUpdate: [],
    updated: [],
    beforeUnmount: [],
    unmounted: [],
    activated: [],
    deactivated: [],
    errorCaptured: [],
    serverPrefetch: [],
    renderTracked: [],
    renderTriggered: [],
  }
}

/**
 * 执行组件 setup，管理 currentInstance、客户端 pauseTracking 与 SSR setup 状态。
 * 返回 setup 的原始结果，由调用方决定如何处理 render 函数 / Promise。
 */
export function runComponentSetup(
  state: ComponentSetupState,
  setup: (props: any, ctx: any) => any,
  props: any,
  options: { ssr?: boolean } = {},
): any {
  const resetSetupInstance = setCurrentInstance(
    state as unknown as ComponentInstance,
  )
  if (!options.ssr) pauseTracking()
  if (options.ssr) setInSSRSetupState(true)
  try {
    return setup(props, {
      // live getter：provide 拷贝后 ctx.injects 实时指向最新注入表
      get injects() {
        return state.injects
      },
    })
  } finally {
    if (options.ssr) setInSSRSetupState(false)
    if (!options.ssr) resetTracking()
    resetSetupInstance()
  }
}

/** 执行组件 render，管理 currentRenderingInstance 窗口 */
export function runComponentRender<T>(
  state: ComponentSetupState,
  render: () => T,
): T {
  const resetRenderingInstance = setCurrentRenderingInstance(
    state as unknown as ComponentInstance,
  )
  try {
    return render()
  } finally {
    resetRenderingInstance()
  }
}
