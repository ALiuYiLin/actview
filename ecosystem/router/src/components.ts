// ============================================================
// RouterLink / RouterView
//   组件使用 defineComponent 手动定义（发布产物不依赖 Babel 插件）。
// ============================================================

import {
  computed,
  defineComponent,
  lazy,
  unref,
  useContext,
} from 'actview'
import { jsx as jsxImpl } from '@actview/jsx'
import {
  provideContext,
  routeContext,
  viewDepthContext,
} from './context'
import { useLink, useRouter } from './composables'
import type {
  RouteLocationNormalizedLoaded,
  RouteRecordNormalized,
  RouterLinkProps,
  RouterViewProps,
} from './types'

const createVNode = jsxImpl as (
  type: any,
  props: Record<string, any>,
) => any

/** 懒加载 loader → lazy 组件缓存，避免每次渲染创建新的异步组件 */
const lazyCache = new WeakMap<Function, any>()

function resolveRouteComponent(component: any): any {
  if (typeof component === 'function') {
    let cached = lazyCache.get(component)
    if (!cached) {
      cached = lazy(component as () => Promise<any>)
      lazyCache.set(component, cached)
    }
    return cached
  }
  return component
}

function hasComponents(record: RouteRecordNormalized): boolean {
  return (
    !!record.components &&
    Object.keys(record.components).length > 0
  )
}

function routePropsFor(
  record: RouteRecordNormalized,
  route: RouteLocationNormalizedLoaded,
): Record<string, any> {
  const configured = record.props

  // 未配置 props 时沿用旧版 @actview/router 语义：
  // RouterView 自动把路由数据传给页面组件。
  if (configured === undefined) {
    return {
      path: route.path,
      params: route.params,
      query: route.query,
      hash: route.hash,
      meta: route.meta,
      route,
    }
  }

  if (configured === false) return {}
  if (configured === true) return { ...route.params }
  if (typeof configured === 'function') {
    return configured(route) || {}
  }
  return { ...configured }
}

/** 渲染为 <a>，点击时拦截默认跳转并走 router.push / replace */
export const RouterLink = defineComponent(function RouterLink(
  props: RouterLinkProps,
) {
  const router = useRouter()
  const link = useLink(props)
  const { href, isActive, isExactActive, navigate } = link

  const activeClass = computed(
    () =>
      props.activeClass ??
      router.options.linkActiveClass ??
      'router-link-active',
  )
  const exactActiveClass = computed(
    () =>
      props.exactActiveClass ??
      router.options.linkExactActiveClass ??
      'router-link-exact-active',
  )
  const ariaCurrent = computed(
    () => props.ariaCurrentValue ?? 'page',
  )

  return () => {
    if (props.custom) {
      const customChildren = props.children
      if (typeof customChildren === 'function') {
        return customChildren({
          route: link.route.value,
          href: href.value,
          isActive: isActive.value,
          isExactActive: isExactActive.value,
          navigate,
        })
      }
      return customChildren ?? null
    }

    const {
      to: _to,
      replace: _replace,
      activeClass: _activeClass,
      exactActiveClass: _exactActiveClass,
      ariaCurrentValue: _ariaCurrentValue,
      custom: _custom,
      viewTransition,
      children,
      onClick,
      class: userClass,
      style: userStyle,
      ...rest
    } = props

    const classes: any[] = []
    if (userClass != null && userClass !== '') {
      classes.push(userClass)
    }
    if (isActive.value && activeClass.value) {
      classes.push(activeClass.value)
    }
    if (isExactActive.value && exactActiveClass.value) {
      classes.push(exactActiveClass.value)
    }

    const handleClick = (event: MouseEvent): void => {
      if (typeof onClick === 'function') {
        onClick(event)
      } else if (Array.isArray(onClick)) {
        for (const handler of onClick) {
          if (typeof handler === 'function') handler(event)
        }
      }

      if (event.defaultPrevented) return

      const startTransition = (document as any)?.startViewTransition
      if (
        viewTransition &&
        typeof startTransition === 'function'
      ) {
        startTransition.call(document, () => navigate(event))
      } else {
        navigate(event)
      }
    }

    return createVNode('a', {
      ...rest,
      href: href.value,
      class: classes.length > 0 ? classes : undefined,
      style: userStyle,
      'aria-current': isExactActive.value
        ? ariaCurrent.value
        : null,
      onClick: handleClick,
      children,
    })
  }
}, 'RouterLink')

/**
 * 路由出口：按匹配链当前深度渲染对应组件。
 * 默认注入 path / params / query / hash / meta / route 这些 props；
 * 记录上配置 props 时改用 vue-router 的 props 语义。
 */
export const RouterView = defineComponent(function RouterView(
  props: RouterViewProps,
) {
  const router = useRouter()
  router._ensureStarted()

  const inheritedRouteRef = useContext(routeContext)
  const parentDepth = useContext(viewDepthContext)

  const routeRef = computed<RouteLocationNormalizedLoaded>(() => {
    const explicit = unref(props.route)
    if (explicit) return explicit
    if (inheritedRouteRef) return unref(inheritedRouteRef)
    return router._route
  })

  const viewName = computed(() => props.name ?? 'default')

  const depth = computed(() => {
    const matched = routeRef.value.matched
    let index = unref(parentDepth)
    while (
      index < matched.length &&
      !hasComponents(matched[index])
    ) {
      index++
    }
    return index
  })

  const nextDepth = computed(() => depth.value + 1)

  // RouterView 自己成为后代 RouterView / useRoute 的 Provider。
  provideContext(routeContext, routeRef)
  provideContext(viewDepthContext, nextDepth)

  return () => {
    const route = routeRef.value
    const matchedRecord = route.matched[depth.value]
    const viewComponent =
      matchedRecord?.components?.[viewName.value]

    if (!matchedRecord || !viewComponent) {
      return props.children ?? null
    }

    const routeProps = routePropsFor(matchedRecord, route)

    // 除去 RouterView 自身 props 后，其余属性透传给页面组件。
    const attrs: Record<string, any> = { ...props }
    delete attrs.name
    delete attrs.route
    delete attrs.children

    const componentProps = {
      ...routeProps,
      ...attrs,
    }

    const resolved = resolveRouteComponent(viewComponent)
    return createVNode(resolved, componentProps)
  }
}, 'RouterView')
