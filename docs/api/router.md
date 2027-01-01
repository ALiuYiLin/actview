---
description: "@actview/router API：createRouter、Router、history、匹配记录、导航守卫、RouterLink 与 RouterView。"
---

# 路由 {#router}

`@actview/router` 是 ActView 的官方路由包，API 参考 vue-router，并兼容旧版 ActView 路由的部分接口。

```ts
import {
  createRouter,
  createWebHistory,
  createWebHashHistory,
  createMemoryHistory,
  RouterLink,
  RouterView,
  useRouter,
  useRoute,
} from '@actview/router'
```

## createRouter()

```ts
function createRouter(options: RouterOptions): Router
```

```ts
interface RouterOptions {
  history: RouterHistory
  routes: RouteRecordRaw[]
  parseQuery?: (search: string) => LocationQuery
  stringifyQuery?: (query: LocationQueryRaw) => string
  linkActiveClass?: string
  linkExactActiveClass?: string
  sensitive?: boolean   // 默认 false
  strict?: boolean      // 默认 false
}
```

`createRouter()` 会同步创建 matcher 并注册 history 监听器，但不会立即执行首次导航。首次导航在以下时机启动（幂等）：

- `app.use(router)`；
- 第一次挂载 `RouterView` / `RouterLink`；
- 调用 `router.isReady()`；
- 首次 `router.push()` / `replace()`（此前的初始导航会被跳过）。

建议在入口执行 `app.use(router)`。同一个 router 可以安装到多个 App，但每个 App 有自己的上下文；`currentRouter` 始终指向最近创建的实例。

## Router

```ts
interface Router {
  currentRoute: CurrentRoute
  options: RouterOptions
  listening: boolean

  push(to: RouteLocationRaw): Promise<NavigationFailure | void>
  replace(to: RouteLocationRaw): Promise<NavigationFailure | void>
  back(): void
  forward(): void
  go(delta: number): void

  resolve(
    to: RouteLocationRaw,
    currentLocation?: RouteLocationNormalizedLoaded,
  ): RouteLocationNormalizedLoaded

  beforeEach(guard: NavigationGuard): () => void
  beforeResolve(guard: NavigationGuard): () => void
  afterEach(hook: RouterAfterEachHook): () => void
  onError(handler: (error, to, from) => void): () => void

  isReady(): Promise<void>
  install(app: App): void

  getRoutes(): RouteRecordNormalized[]
  hasRoute(name: RouteRecordName): boolean
  addRoute(route: RouteRecordRaw): () => void
  addRoute(parentName: RouteRecordName, route: RouteRecordRaw): () => void
  removeRoute(name: RouteRecordName): void
  clearRoutes(): void

  match(path: string): MatchedRoute[] | null
}
```

### currentRoute

`CurrentRoute` 是：

```ts
type CurrentRoute = ShallowRef<RouteLocationNormalizedLoaded> &
  Readonly<RouteLocationNormalizedLoaded>
```

即同时提供 vue-router 风格的 `.value` 与旧版直接字段：

```ts
router.currentRoute.value.path
router.currentRoute.path
router.currentRoute.value.fullPath
router.currentRoute.fullPath
```

底层是 `shallowRef`，每次成功导航替换整个路由对象；字段读取会自动追踪。

### resolve()

解析目标位置但不导航，不跟随路由记录的 `redirect`。支持字符串、路径对象与命名对象；字符串 / 对象路径可以包含相对路径与 query / hash。

```ts
router.resolve('/users/42?tab=posts#bio')
router.resolve({ name: 'user', params: { id: 42 } })
router.resolve({ path: '/users/42', query: { tab: 'posts' } })
```

返回值包含 `path`、`name`、`params`、`query`、`hash`、`fullPath`、`matched`、`meta`、`href` 与 `redirectedFrom`。

### push / replace

```ts
await router.push('/about')
await router.replace({ name: 'user', params: { id: 42 } })
```

- 成功 resolve 为 `undefined`；
- 拒绝导航 resolve 为 `NavigationFailure`；
- 守卫抛错时 Promise reject；
- 新导航会取消尚未完成的前一次导航；
- 对同一路由位置的重复导航返回 `duplicated` failure，除非对象带 `force: true`；
- 对象可带 `state`，会作为 history state 传递。

### go / back / forward

`back()` / `forward()` 分别等价于 `go(-1)` / `go(1)`。history 的 pop 会触发导航守卫，被中止时 URL / 内存位置会恢复。

### 路由守卫

```ts
type NavigationGuard = (
  to: RouteLocationNormalizedLoaded,
  from: RouteLocationNormalizedLoaded,
  next: NavigationGuardNext,
) => void | Error | boolean | RouteLocationRaw | Promise<void | Error | boolean | RouteLocationRaw>

type NavigationGuardNext = (
  to?: RouteLocationRaw | boolean | Error | void,
) => void
```

执行顺序：`beforeEach` → 匹配链 `beforeEnter` → `beforeResolve` → 更新 history / currentRoute → `afterEach`。

- 返回值 / `next()` 参数：`undefined` / `true` 放行，`false` 中止，字符串或对象重定向，`Error` 抛错；
- 声明第三个参数与不声明第三个参数均受支持；不声明 `next` 且返回 `void` / `Promise<void>` 时视为放行（旧版兼容）；
- `afterEach(to, from, failure?)` 在失败导航时也会执行并传入 failure；
- 注册函数返回取消注册函数。

### onError

```ts
router.onError((error, to, from) => {
  console.error(error)
})
```

守卫抛错时调用。注册函数返回取消函数。没有注册处理器时错误由 `push` / `replace` 返回的 Promise 呈现。

### 动态路由

```ts
const remove = router.addRoute({ path: '/dynamic', component: Page })
const removeChild = router.addRoute('parent', {
  path: 'child',
  component: Child,
})

router.removeRoute('parent')
router.clearRoutes()
```

`addRoute` 返回移除函数；`removeRoute` 移除指定 name 的记录及其子记录。

### isReady()

```ts
await router.isReady()
```

等待首次导航完成。成功时 resolve；首次导航被中止 / 重复时 reject 对应的 `NavigationFailure`，守卫抛错时 reject 原错误。调用会启动尚未开始的首次导航。

### match()

旧版兼容接口：

```ts
router.match('/users/42')
// MatchedRoute[] | null
interface MatchedRoute {
  record: RouteRecordRaw
  path: string
  params: RouteParams
}
```

## 路由记录

```ts
interface RouteRecordRaw {
  path: string
  name?: string | symbol
  component?: RouteComponent
  components?: Record<string, RouteComponent>
  redirect?: RouteLocationRaw | ((to, from) => RouteLocationRaw)
  children?: RouteRecordRaw[]
  meta?: Record<string, any>
  beforeEnter?: NavigationGuard | NavigationGuard[]
  props?: boolean | Record<string, any> | ((to) => Record<string, any>)
}
```

- `component` 是默认视图的简写；`components` 用于命名视图；
- 组件可以是 `defineComponent` 产物，也可以是返回 Promise 的懒加载函数（通过 `lazy()` 包装）；
- `path` 中的参数支持 `:id`、`:id?`、`:ids+`、`:ids*`、`:id(\d+)`、`:pathMatch(.*)*`；`*` 为 catch-all 简写；
- 嵌套子路由的相对路径拼接父路径；以 `/` 开头的子路径仍保留父级匹配链；
- `meta` 会与父级合并，子级覆盖同名键。

匹配优先级按路径分数计算：静态段优先于参数段，带自定义正则的参数优先于普通参数，必需参数优先于可选 / 重复参数，catch-all 优先级最低。因此 `/a` 注册在 `/a/b` 之前不会遮蔽后者，`/users/new` 也会优先于 `/users/:id`。

### 规范化记录

`matched` 中的元素类型是 `RouteRecordNormalized`：

```ts
interface RouteRecordNormalized {
  path: string                    // 拼接父级后的完整路径
  name?: string | symbol
  component?: RouteComponent
  components: Record<string, RouteComponent>
  redirect?: RouteRecordRedirectOption
  children: RouteRecordRaw[]
  meta: Record<string, any>       // 已合并父级的累计 meta
  beforeEnter?: NavigationGuard | NavigationGuard[]
  props?: RouteRecordProps
  record: RouteRecordRaw          // 原始记录（旧版兼容）
  parent?: RouteRecordNormalized
}
```

## 路由位置与 URL

```ts
interface RouteLocationNormalized {
  path: string
  name?: string | symbol
  params: Record<string, string | string[]>
  query: Record<string, string | null | (string | null)[]>
  hash: string
  fullPath: string
  matched: RouteRecordNormalized[]
  meta: Record<string, any>
  redirectedFrom?: RouteLocationNormalized
  href: string
}
```

- `path` 不含 query / hash；发生重定向时是最终目标路径；
- 重复参数（`*` / `+`）解析为字符串数组；
- `query` 的数值 / 布尔输入在导航对象中规范化为字符串；
- `hash` 未传 `#` 时 ActView 会补上；
- `fullPath` 包含编码后的 query 与 hash；
- `href` 经过 history 的 base 处理，适合直接用于 `<a>`；
- `redirectedFrom` 是触发重定向的原始目标（使用首次重定向的 from）。

`RouteLocationRaw` 支持：

```ts
'/about'
{
  path: '/users/42',
  query: { tab: 'posts' },
  hash: '#bio',
  replace?: boolean,
  force?: boolean,
  state?: HistoryState,
}
{
  name: 'user',
  params: { id: 42 },
  query: { tab: 'posts' },
}
```

`push({ path, replace: true })` 会替换当前历史记录， `push()` 默认压入新记录；守卫重定向返回的对象也可带 `replace` 与 `state`。路由记录上的 `redirect` 目标不会强制改变本次导航的 replace 标志。

## 导航失败

```ts
enum NavigationFailureType {
  aborted = 4,
  cancelled = 8,
  duplicated = 16,
}

interface NavigationFailure {
  type: NavigationFailureType
  from: RouteLocationNormalizedLoaded
  to: RouteLocationNormalizedLoaded
  message: string
}

function isNavigationFailure(
  error: unknown,
  type?: number,
): error is NavigationFailure
```

失败对象不会作为 `push` Promise 的 rejection，而是 resolve 值。`type` 可以是单个失败类型；`isNavigationFailure(error, type)` 用按位判断，方便组合过滤。

## History

```ts
interface RouterHistory {
  readonly location: string
  readonly state: HistoryState
  readonly base: string
  createHref(location: string): string
  push(to: string, state?: HistoryState): void
  replace(to: string, state?: HistoryState): void
  go(delta: number, triggerListeners?: boolean): void
  listen(callback: HistoryListener): () => void
  destroy(): void
}

type HistoryListener = (
  to: string,
  from: string,
  info: {
    type: 'pop' | 'push' | 'replace'
    delta?: number
    direction?: 'back' | 'forward' | ''
  },
) => void
```

`push` / `replace` 只改变历史位置，由 router 在守卫确认后调用；`listen` 会收到 `pop`，并为兼容旧版 ActView 同时通知 `push` / `replace`（router 自身的监听只消费 `pop`）。

### createMemoryHistory()

```ts
function createMemoryHistory(initial = '/'): RouterHistory
```

内存历史。第一个参数是**起始位置**（旧版 ActView 语义），默认 `/`，不操作浏览器。适合测试与 SSR。

```ts
const router = createRouter({
  history: createMemoryHistory('/users/42'),
  routes,
})
```

### createWebHistory()

```ts
function createWebHistory(base?: string): RouterHistory
```

基于 History API（`pushState` + `popstate`）。不传 `base` 时使用文档的 `<base href>` 或 `/`。浏览器之外调用会抛错。

### createWebHashHistory()

```ts
function createWebHashHistory(base?: string): RouterHistory
```

Hash 模式，例如 `/app#/users/42`。未传 `base` 时使用当前 pathname + search。浏览器之外调用会抛错。

## RouterView

```ts
interface RouterViewProps {
  name?: string
  route?: RouteLocationNormalizedLoaded | Ref<RouteLocationNormalizedLoaded>
  children?: any
  class?: any
  style?: any
  [key: string]: any
}
```

- `name`：命名视图名，默认 `'default'`；
- `route`：用给定路由渲染（而不是当前路由），可传路由对象或 ref；嵌套 RouterView 会继承该路由；
- `children`：没有匹配组件时显示的 fallback，不作为 props 传给页面组件；
- 其余 DOM 属性会透传给页面组件。

路由组件 props：

| 记录配置 | 传入页面组件的 props |
| --- | --- |
| 未配置 `props` | `path`、`params`、`query`、`hash`、`meta`、`route` |
| `props: true` | `{ ...route.params }` |
| `props: false` | 无路由 props |
| `props: { ... }` | 对象本身 |
| `props: (route) => ({ ... })` | 函数返回值 |

ActView 的默认注入是旧版兼容行为；需要更接近 vue-router 的严格语义时，为记录配置 `props: false`，并在组件内使用 `useRoute()`。`<RouterView>` 上的其他属性会在路由 props 之后合并，同名时覆盖路由 props。

嵌套 RouterView 通过内部 Context 传递匹配深度；没有 `components` 的分组记录会被跳过。页面组件为函数时按懒加载处理（使用 `lazy()` 包装并缓存），因此运行库中不带编译器包装的页面必须使用 `defineComponent`。

## RouterLink

```ts
interface RouterLinkProps {
  to: RouteLocationRaw
  replace?: boolean
  activeClass?: string
  exactActiveClass?: string
  ariaCurrentValue?: string   // 默认 'page'
  custom?: boolean
  viewTransition?: boolean
  children?: any
  class?: any
  style?: any
  [key: string]: any
}
```

- `to`：目标位置；`replace` 使用 `router.replace()`；
- `activeClass` / `exactActiveClass` 未传时使用 router options 或默认 `router-link-active` / `router-link-exact-active`；
- exact-active 时设置 `aria-current`，值由 `ariaCurrentValue` 决定；
- `viewTransition` 在支持 `document.startViewTransition` 的浏览器中包裹导航；
- `custom` 为 true 且 `children` 为函数时，callback 收到 `{ route, href, isActive, isExactActive, navigate }` 并负责渲染；
- 其余属性透传到 `<a>`；用户 `onClick` 先执行，调用 `preventDefault()` 会阻止导航。

点击会忽略带修饰键、非左键、`defaultPrevented` 和 `target="_blank"` 的事件。active 判断基于匹配记录与 params，不比较 query / hash。

## useRouter / useRoute / useLink

```ts
function useRouter(): Router
function useRoute(): RouteLocationNormalizedLoaded

function useLink(props: {
  to: RouteLocationRaw | Ref<RouteLocationRaw>
  replace?: boolean | Ref<boolean>
}): {
  route: ComputedRef<RouteLocationNormalizedLoaded>
  href: ComputedRef<string>
  isActive: ComputedRef<boolean>
  isExactActive: ComputedRef<boolean>
  navigate(e?: MouseEvent): Promise<NavigationFailure | void>
}
```

- `useRouter()` 从 Context 获取 router，找不到时抛出；
- `useRoute()` 返回稳定的响应式外观对象；多次读取字段会追踪当前路由；
- `useLink()` 是 RouterLink 的核心逻辑，可用于自定义链接；`navigate` 会处理点击守卫并吞掉导航错误，避免点击导致未处理 rejection；
- 组件外调用前两者时回退到最近创建的 router；`useLink` 会确保初始导航已启动。

## Context

以下 Context 键用于高级集成与 SSR：

```ts
const routerContext: Context<Router | null>
const routeContext: Context<Ref<RouteLocationNormalizedLoaded> | null>
const viewDepthContext: Context<number | Ref<number>>
```

- `app.use(router)` 会写入 `routerContext` 与 `routeContext`；
- `renderToString` 不接收 App 时，可以用 `<routerContext.Provider>` 与 `<routeContext.Provider value={router.currentRoute}>` 包装 VNode 树；
- `routeContext` 保存的是路由 ref，不是路由对象；消费方应使用 `useRoute()` 而不是直接读取；
- `viewDepthContext` 供 RouterView 嵌套使用，一般不需要手动提供。

## 其他导出

| 导出 | 说明 |
| --- | --- |
| `START_LOCATION` | 尚未开始首次导航时的路由位置对象 |
| `currentRouter` | 最近创建的 Router（旧版单例兼容） |
| `isNavigationFailure(error, type?)` | 判断导航失败对象 |
| `parseQuery(search)` / `stringifyQuery(query)` | 默认 query 解析 / 序列化 |
| `createRouterMatcher(routes, options?)` | 底层匹配器；返回 `addRoute` / `removeRoute` / `resolve` / `getRoutes` / `getRecordMatcher` / `clearRoutes` 等能力，`resolve` 返回的 params 尚未解码 |
| `RouterLink` / `RouterView` / `useRouter` / `useRoute` / `useLink` | 组件与组合式函数 |

## 当前范围

不包含 `onBeforeRouteLeave` / `onBeforeRouteUpdate` / `beforeRouteEnter`、`scrollBehavior`、路由 `alias`、typed routes、DevTools 与内置测试工具；守卫不会等待异步路由组件加载，懒加载由 `Suspense` 负责。
