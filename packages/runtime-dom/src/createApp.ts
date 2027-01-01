// ============================================================
// createApp — 创建应用实例
// ============================================================

import { render, unmount } from './renderer'
import { hydrate } from './hydrate'
import {
  DEFAULT_INHERIT_ATTRS,
  handleError,
} from '@actview/runtime-core'
import type {
  AppConfig,
  AppContext,
  Context,
  InternalVNode,
} from '@actview/runtime-core'

/** 挂载选项 */
export interface MountOptions {
  /** true：复用容器中已有的 SSR DOM，执行水合而不是清空重建 */
  hydrate?: boolean
}

/** 应用插件：函数或带 install 方法的对象 */
export type Plugin<Options extends unknown[] = unknown[]> =
  | ((app: App, ...options: Options) => any)
  | { install: (app: App, ...options: Options) => any }

export interface App {
  /** 应用级配置；支持 errorHandler 与 inheritAttrs */
  readonly config: AppConfig

  /**
   * 合并应用级配置。挂载前配置对所有组件生效。
   * 典型用法：配置根节点属性透传白名单。
   */
  setConfig(config: Partial<AppConfig>): this

  /** 安装插件；同一插件只安装一次 */
  use<Options extends unknown[]>(
    plugin: Plugin<Options>,
    ...options: Options
  ): this

  /**
   * 为整个应用树设置 Context 值（根组件及后代均可通过 useContext 读取）。
   * 应在 mount 前调用；根组件挂载时会复制应用级 Context 表作为起始层。
   */
  setContext<T>(context: Context<T>, value: T): this

  /**
   * 挂载应用。
   * @param container CSS 选择器或实际的 DOM 元素
   * @param options.hydrate 是否水合 SSR DOM，默认 false
   */
  mount(container: string | Element, options?: MountOptions): void

  /** 卸载应用并执行 onUnmount 注册的清理函数 */
  unmount(): void

  /** 注册应用卸载时的清理函数（常用于插件清理） */
  onUnmount(cleanup: () => any): void
}

/** 根组件 VNode：type 为组件（{ __setup }），props 来自 createApp 的 rootProps */
function buildRootVNode(
  rootComponent: unknown,
  rootProps: Record<string, any> | undefined,
  appContext: AppContext,
): InternalVNode {
  return {
    $$typeof: Symbol.for('actview.element'),
    type: rootComponent as InternalVNode['type'],
    key: null,
    ref: null,
    props: rootProps ? { ...rootProps } : {},
    appContext,
  }
}

function resolveContainer(
  container: string | Element,
  method: 'mount',
): Element {
  if (typeof container !== 'string') return container
  const host = document.querySelector<Element>(container)
  if (!host) {
    throw new Error(`[actview] createApp.${method}: 找不到容器 ${container}`)
  }
  return host
}

/** 创建应用实例 */
export function createApp(
  rootComponent?: unknown,
  rootProps?: Record<string, any>,
): App {
  const appContext: AppContext = {
    config: {
      inheritAttrs: DEFAULT_INHERIT_ATTRS,
    },
    contextValues: new Map(),
  }
  const installedPlugins = new WeakSet<object>()
  const unmountCallbacks: Array<() => any> = []

  let rootVNode: InternalVNode | null = null
  let container: Element | null = null
  let isMounted = false
  let hasMounted = false

  const app: App = {
    get config() {
      return appContext.config
    },

    setConfig(config) {
      if (!config || typeof config !== 'object') {
        console.warn('[actview] app.setConfig: config 必须是对象')
        return app
      }
      if ('errorHandler' in config) {
        appContext.config.errorHandler = config.errorHandler
      }
      if ('inheritAttrs' in config) {
        appContext.config.inheritAttrs = Array.isArray(config.inheritAttrs)
          ? [...config.inheritAttrs]
          : config.inheritAttrs
      }
      return app
    },

    use(plugin, ...options) {
      if (installedPlugins.has(plugin as object)) return app
      if (typeof plugin === 'function') {
        installedPlugins.add(plugin)
        plugin(app, ...options)
      } else if (plugin && typeof plugin.install === 'function') {
        installedPlugins.add(plugin)
        plugin.install(app, ...options)
      } else {
        console.warn(
          '[actview] app.use: 插件必须是函数或带 install 方法的对象',
        )
      }
      return app
    },

    setContext<T>(context: Context<T>, value: T) {
      appContext.contextValues.set(context, value)
      return app
    },

    onUnmount(cleanup) {
      if (typeof cleanup !== 'function') {
        console.warn('[actview] app.onUnmount: 清理函数必须是函数')
        return
      }
      unmountCallbacks.push(cleanup)
    },

    mount(target, options = {}) {
      if (isMounted) {
        console.warn(
          '[actview] app.mount: 应用已经挂载，请先调用 app.unmount()',
        )
        return
      }
      if (hasMounted) {
        console.warn(
          '[actview] app.mount: 应用实例已卸载，不能重复挂载；请创建新的应用实例',
        )
        return
      }

      const host = resolveContainer(target, 'mount')
      const vnode = buildRootVNode(rootComponent, rootProps, appContext)
      if (options.hydrate) {
        hydrate(vnode, host)
      } else {
        host.innerHTML = ''
        render(vnode, host)
      }
      rootVNode = vnode
      container = host
      isMounted = true
      hasMounted = true
    },

    unmount() {
      if (!isMounted || !rootVNode) {
        console.warn('[actview] app.unmount: 应用尚未挂载')
        return
      }

      const root = rootVNode
      const host = container
      try {
        for (const cleanup of unmountCallbacks.splice(0)) {
          try {
            const result = cleanup()
            if (result && typeof result.then === 'function') {
              result.catch((err: unknown) =>
                handleError(err, root.component, 'app.unmount', false),
              )
            }
          } catch (err) {
            handleError(err, root.component, 'app.unmount', false)
          }
        }
        unmount(root, host ?? undefined)
      } finally {
        rootVNode = null
        container = null
        isMounted = false
      }
    },
  }

  return app
}
