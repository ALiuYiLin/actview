// ============================================================
// 路由 Context
//   ActView 没有 provide/inject，这里用 createContext 传递 router、
//   当前路由 ref 与 RouterView 嵌套深度。
// ============================================================

import { createContext, getCurrentInstance } from 'actview'
import type { Context, Ref } from 'actview'
import type {
  RouteLocationNormalizedLoaded,
  Router,
} from './types'

/** 当前应用 / 组件树中的 router */
export const routerContext = createContext<Router | null>(null)

/**
 * 当前路由 ref。RouterView 用 computed 覆盖它，
 * 使显式 `route` prop 也能传递给嵌套 RouterView。
 */
export const routeContext = createContext<
  Ref<RouteLocationNormalizedLoaded> | null
>(null)

/** RouterView 嵌套深度，父 RouterView 提供 depth + 1 */
export const viewDepthContext = createContext<number | Ref<number>>(0)

/**
 * 向当前组件的后代写入 Context 值。
 * 与 Context.Provider 一样复制 Map，避免影响父级 / 兄弟组件。
 */
export function provideContext<T>(context: Context<T>, value: T): void {
  const instance = getCurrentInstance()
  if (!instance) return
  const next = new Map(instance.contextValues)
  next.set(context as Context<any>, value)
  instance.contextValues = next
}
