---
description: 使用官方 @actview/router 定义路由、导航守卫、嵌套视图、懒加载与重定向。
---

# 路由 {#routing}

ActView 官方路由包是 **`@actview/router`**。它参考 vue-router 的 history、匹配器、导航守卫与 `RouterLink` / `RouterView` 模型，同时保留旧版 ActView 路由的 `currentRouter`、`router.match()` 与自动注入路由 props 等兼容行为。

```bash
pnpm add @actview/router
```

## 定义路由并安装

```ts
// src/router.ts
import { createRouter, createWebHistory } from '@actview/router'
import { HomePage } from './pages/HomePage'
import { AboutPage } from './pages/AboutPage'
import { UserPage } from './pages/UserPage'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/about', name: 'about', component: AboutPage },
    { path: '/user/:id', name: 'user', component: UserPage },
  ],
})
```

```tsx
// src/App.tsx
import { createApp } from 'actview'
import { RouterLink, RouterView } from '@actview/router'
import { router } from './router'

function App() {
  return (
    <div>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/about">关于</RouterLink>
        <RouterLink to="/user/42">用户 42</RouterLink>
      </nav>
      <RouterView />
    </div>
  )
}

const app = createApp(App)
app.use(router)
app.mount('#app')
```

`app.use(router)` 会把 router 与当前路由 ref 写入应用 Context。`RouterView`、`RouterLink`、`useRouter()`、`useRoute()` 都优先读取 Context；因此同一个进程中可以有多个 App、各自安装不同的 router。

如果没有调用 `app.use(router)`，`RouterView` / `RouterLink` 会回退到最近一次 `createRouter()` 返回的 `currentRouter` 单例。这是旧版兼容行为；多 App 场景应始终安装 router。

## 路由组件

`RouterView` 在当前匹配链的对应深度渲染路由组件。**未配置 `props` 时，ActView 会自动注入以下 props**（vue-router 只在显式配置 `props` 时注入）：

```tsx
function UserPage(props: {
  path: string
  params: Record<string, string>
  query: Record<string, string | null | (string | null)[]>
  hash: string
  meta: Record<string, any>
  route: RouteLocationNormalizedLoaded
}) {
  return <p>用户 {props.params.id}，当前路径 {props.path}</p>
}
```

也可以改用 `useRoute()` 读取响应式路由对象，或配置路由记录的 `props`：

```ts
routes: [
  {
    path: '/user/:id',
    component: UserPage,
    props: true, // 只注入 route.params
  },
  {
    path: '/static',
    component: StaticPage,
    props: { source: 'route' },
  },
  {
    path: '/fn/:id',
    component: FnPage,
    props: (route) => ({ id: route.params.id }),
  },
  {
    path: '/no-props',
    component: BarePage,
    props: false,
  },
]
```

- 未配置 `props`：注入 `path`、`params`、`query`、`hash`、`meta`、`route` 六个 props（ActView 兼容语义）。
- `props: true`：只注入 `route.params`。
- `props: false`：不注入路由 props。
- `props` 为对象：原样作为 props。
- `props` 为函数：以已解析路由为参数，返回 props 对象。

除 `name`、`route`、`children` 外，写在 `<RouterView>` 上的属性会透传给页面组件；`class` / `style` 仍会按根节点属性透传规则合并。

## useRouter / useRoute

```tsx
import { RouterView, RouterLink, useRoute, useRouter } from '@actview/router'

export function Nav() {
  const router = useRouter()
  const route = useRoute()

  return (
    <div>
      <p>当前路径：{route.path}</p>
      <p>当前参数：{route.params.id ?? '无'}</p>
      <button onClick={() => router.push('/about')}>去关于页</button>
      <RouterLink to="/">首页</RouterLink>
      <RouterView />
    </div>
  )
}
```

- `useRouter()` 返回应用的 router；找不到时抛出错误。
- `useRoute()` 返回**稳定的响应式路由对象**。`const route = useRoute()` 只执行一次，之后 `route.path`、`route.params` 等会随导航更新；它等于 `router.currentRoute.value` 所描述的当前路由，但不是同一个对象引用。
- 在组件外可以直接读取 `router.currentRoute.value`，或使用 `currentRouter`（旧版单例导出）。
- `router.currentRoute` 同时提供旧版字段访问：`router.currentRoute.path`、`router.currentRoute.fullPath` 等仍然可用。推荐新代码使用 `.value`。
- 在组件外调用 `useRouter()` / `useRoute()` 时，会回退到最近创建的 router；组件内请依赖 Context，以支持多 App 隔离。

## 匹配语法

| 路径 | 说明 |
| --- | --- |
| `/users` | 静态段 |
| `/users/:id` | 必需参数 |
| `/users/:id?` | 可选参数（未提供时省略该段） |
| `/files/:ids+` | 可重复参数，`params.ids` 为数组 |
| `/files/:ids*` | 零次或多次，可选且可重复 |
| `/users/:id(\d+)` | 自定义正则；不满足时该记录不命中 |
| `/:pathMatch(.*)*` | catch-all；`params.pathMatch` 为数组 |
| `*` | catch-all 简写，等价于 `/:pathMatch(.*)*`（ActView 兼容） |

嵌套路由使用 `children`，子路径可以是相对路径，也可以以 `/` 开头（绝对路径仍保留父级匹配链）。路径按静态段 / 正则参数 / 动态参数 / 可选与重复参数 / catch-all 的优先级排序，避免 `/a` 注册在 `/a/b` 前面时遮蔽后注册的多段路由。

```ts
routes: [
  {
    path: '/user/:id',
    component: UserLayout,
    children: [
      { path: 'profile', component: UserProfile },
      { path: 'posts', component: UserPosts },
    ],
  },
]
```

```tsx
function UserLayout(props: { params: Record<string, string> }) {
  return (
    <div>
      <p>用户 {props.params.id}</p>
      <RouterView />
    </div>
  )
}
```

## Query 与 hash

```ts
router.push('/list?page=2&tag=vue&tag=router#top')
router.push({
  path: '/list',
  query: { page: 2, keyword: 'actview' },
  hash: '#top',
})
```

- query 的值支持字符串、数字、布尔、`null` 与数组；数字 / 布尔会被规范化为字符串。
- 重复的 query key 解析为数组。
- `parseQuery` / `stringifyQuery` 单独导出，也可以通过 `RouterOptions.parseQuery` / `stringifyQuery` 替换默认实现。
- 路由路径中的参数会做 URL 编码 / 解码；`route.params` 是解码后的值，完整 URL 保存在 `fullPath`。

## 编程式导航

```ts
const failure = await router.push('/about')
await router.replace({ name: 'user', params: { id: 42 } })
router.back()
router.forward()
router.go(-2)

router.resolve('/users/42')          // 解析 path / params / query / fullPath / href
router.resolve({ name: 'user', params: { id: 42 } })
```

`push` / `replace` 返回 Promise，导航成功时 resolve 为 `undefined`，被守卫中止或重复导航时 resolve 为 `NavigationFailure`，守卫抛错时 reject。

```ts
import { isNavigationFailure, NavigationFailureType } from '@actview/router'

const failure = await router.push('/secret')
if (isNavigationFailure(failure, NavigationFailureType.aborted)) {
  console.log('导航被守卫中止')
}
```

失败类型：

| 类型 | 含义 |
| --- | --- |
| `NavigationFailureType.aborted` | 守卫返回 `false` 或调用 `next(false)` |
| `NavigationFailureType.cancelled` | 尚未完成时被后发起的导航取代 |
| `NavigationFailureType.duplicated` | 已经处于同一路由位置 |

`{ path: '/same', force: true }` 可以跳过重复导航检查。相同路径但 query / hash / params 不同的导航不会被判定为重复。

## 导航守卫

```ts
router.beforeEach((to, from) => {
  if (to.path === '/admin' && !isLoggedIn.value) return '/login'
})

router.beforeResolve((to) => {
  // 所有路由级 beforeEnter 已执行，最终导航确认之前
})

router.afterEach((to, from, failure) => {
  document.title = `${to.meta.title ?? to.path} - 我的站点`
})
```

执行顺序：

1. 全局 `beforeEach`
2. 匹配链上各记录的 `beforeEnter`
3. 全局 `beforeResolve`
4. 确认导航：更新 history / `currentRoute`
5. 全局 `afterEach`（失败时也会调用，并收到 failure）

守卫支持两种写法：

```ts
// 返回值形式
router.beforeEach((to) => {
  if (to.path === '/old') return '/new'
  if (to.path === '/blocked') return false
  return true
})

// next() 形式
router.beforeEach((to, from, next) => {
  if (to.path === '/old') {
    setTimeout(() => next('/new'), 100)
    return
  }
  next()
})
```

- 返回值可以是 `true` / `undefined`（放行）、`false`（中止）、路径或路由对象（重定向）、`Error`（导致 Promise reject）。
- 异步守卫可以返回 Promise；也可以调用 `next()`。声明了第三个 `next` 参数的守卫若没有调用 `next()`，导航会等待。
- 为了兼容旧版 ActView，不声明 `next` 参数、返回 `void` 或 `Promise<void>` 的守卫会被视为放行。
- 路由记录的 `beforeEnter` 支持单个函数或函数数组。
- `beforeEach` / `beforeResolve` / `afterEach` 返回取消注册函数。

守卫抛错时 `push` / `replace` 会 reject，并触发 `router.onError((error, to, from) => {})` 注册的处理器；未注册处理器时错误由返回的 Promise 呈现。

## 重定向

```ts
routes: [
  { path: '/old', redirect: '/new' },
  { path: '/old-query', redirect: '/new?source=old' },
  {
    path: '/old-name',
    redirect: { name: 'target', params: { id: '9' } },
  },
  {
    path: '/legacy/:id',
    redirect: (to) => ({
      name: 'target',
      params: { id: to.params.id },
      query: { ...to.query, from: 'legacy' },
    }),
  },
]
```

- 字符串重定向未自带 query / hash 时，会继承原位置的 query 与 hash；自带则使用重定向目标中的值。
- 使用 `path` 的目标不再继承原 params；使用 `name` 的目标默认继承原 params。
- 重定向发生在守卫之前。最终到达的路由会执行目标路由的守卫与 `beforeEnter`，源记录自身的 `beforeEnter` 不会执行。
- 最终路由的 `redirectedFrom` 保存最初的目标位置。
- 重定向函数可以返回 Promise；重定向链超过 30 次会抛出无限重定向错误。

## 嵌套视图与命名视图

路由记录可以直接写 `component`，也可以写 `components` 命名视图表：

```ts
routes: [
  {
    path: '/settings',
    components: {
      default: SettingsMain,
      sidebar: SettingsSidebar,
    },
  },
]
```

```tsx
<RouterView name="sidebar" />
<RouterView />
```

- 没有对应命名视图时，`RouterView` 渲染它的 `children` 作为 fallback；未提供 children 则渲染 `null`。
- 没有匹配到任何路由时，`RouterView` 同样渲染 fallback / `null`。
- 嵌套 RouterView 的深度会跳过没有 `components` 的分组记录。

## 路由元信息

```ts
routes: [
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: 'users',
        component: AdminUsers,
        meta: { role: 'admin' },
      },
    ],
  },
]
```

子路由的 `meta` 会与父级合并，后出现的字段覆盖同名字段。`route.meta` 是整条匹配链合并后的结果；`route.matched[i].meta` 是到该记录为止的累计结果。

## 懒加载路由

```ts
routes: [
  {
    path: '/heavy',
    component: () => import('./HeavyPage'),
  },
]
```

```tsx
import { Suspense } from 'actview'

function App() {
  return (
    <Suspense fallback={<p>加载中…</p>}>
      <RouterView />
    </Suspense>
  )
}
```

`component` 为函数时由 `lazy()` 包装并缓存。**路由守卫不会等待异步组件加载完成**：守卫只处理导航确认，页面加载由 `Suspense` 与 lazy 的待定状态负责。这与 vue-router 在导航期间解析异步组件的时机不同。SSR 也不会等待懒加载路由组件，参见 [SSR 与懒加载](/guide/built-ins/suspense)。

## RouterLink

```tsx
<RouterLink to="/about" class="nav-link">关于</RouterLink>
<RouterLink
  to={{ name: 'user', params: { id: 42 }, query: { tab: 'posts' } }}
  activeClass="is-active"
  exactActiveClass="is-exact"
>
  用户
</RouterLink>
<RouterLink to="/about" replace>替换导航</RouterLink>
```

- 渲染为 `<a>`，`href` 由 history 的 `createHref()` 生成；点击时调用 `router.push()` 或 `router.replace()`。
- 点击会遵守修饰键、`defaultPrevented`、非左键与 `target="_blank"`：这些情况交给浏览器处理。
- 默认 active class 为 `router-link-active` 与 `router-link-exact-active`，可通过组件 props 或 `RouterOptions.linkActiveClass` / `linkExactActiveClass` 修改。
- exact-active 时自动写入 `aria-current="page"`，可用 `ariaCurrentValue` 覆盖。
- 用户传入的 `class` / `style` 与其他 DOM 属性会保留；用户 `onClick` 先于导航执行，若调用 `preventDefault()` 则不会导航。
- `custom` 为 true 且 `children` 是函数时，children 接收链接状态并负责渲染（不使用 `<a>` 包装）：

```tsx
<RouterLink to="/about" custom>
  {({ href, isActive, navigate }) => (
    <button onClick={navigate} disabled={isActive}>
      去 {href}
    </button>
  )}
</RouterLink>
```

- 链接目标的 active 判断基于路由记录与 params，不要求 query / hash 相同；exact-active 还要求处于匹配链最后一层且 params 一致。

## 动态增删路由

```ts
const remove = router.addRoute({
  path: '/dynamic',
  name: 'dynamic',
  component: DynamicPage,
})

router.addRoute('parent-name', {
  path: 'child',
  name: 'child',
  component: ChildPage,
})

router.hasRoute('dynamic')
router.getRoutes()
router.removeRoute('dynamic')
router.clearRoutes()
```

`addRoute` 返回移除函数；`removeRoute` 按 name 移除记录及其子记录。动态增删不会自动重匹配当前路由，需要重新导航或调用 `resolve` 后再更新视图。

## 旧版接口兼容

```ts
import { currentRouter } from '@actview/router'

currentRouter.push('/about')
currentRouter.currentRoute.path
currentRouter.match('/users/42')
```

- `currentRouter` 是最近一次 `createRouter()` 的实例。
- `router.match(path)` 返回 `MatchedRoute[] | null`，每项包含 `record` / `path` / `params`。
- 路由组件默认注入 `path` / `params` / `query` 等 props。
- `router.currentRoute` 同时保留旧版字段访问。

## SSR

服务端渲染器不接收 App 实例，需要通过路由 Context 让 `RouterView` / `useRoute()` 找到对应的 router：

```tsx
import { renderToStringAsync } from 'actview'
import {
  RouterView,
  createMemoryHistory,
  createRouter,
  routeContext,
  routerContext,
} from '@actview/router'
import { App } from './App'

export async function render(url: string) {
  const router = createRouter({
    history: createMemoryHistory(url),
    routes,
  })

  await router.isReady()

  const html = await renderToStringAsync(
    <routerContext.Provider value={router}>
      <routeContext.Provider value={router.currentRoute}>
        <App />
      </routeContext.Provider>
    </routerContext.Provider>,
  )

  return html
}
```

- 服务端使用 `createMemoryHistory(url)`，并在渲染前等待 `router.isReady()`。
- 客户端使用 `createWebHistory()` 或 `createWebHashHistory()`，在入口 `app.use(router)` 后执行水合。
- SSR 下懒加载路由组件不会完成加载，`Suspense` 的 fallback 也不会输出；需要服务端直出的页面不要使用懒加载路由组件。
- 路由守卫应当确定性地完成；推荐在渲染前完成鉴权重定向，避免服务端输出与客户端首次导航不一致。

## 当前范围

`@actview/router` 当前不包含：

- 组件内的 `onBeforeRouteLeave` / `onBeforeRouteUpdate` 与 `beforeRouteEnter`；
- `scrollBehavior`、滚动位置恢复；
- 路由 `alias` 与 typed routes；
- 内置的测试工具或 DevTools 集成。

核心的 history、匹配、命名路由、嵌套视图、守卫、重定向、导航失败、动态路由与命名视图均已提供。路由测试可使用 `createMemoryHistory()`；由于 `renderToString` 不自动等待导航，SSR 应在渲染前 `await router.isReady()`。

## 下一步

- [API：路由](/api/router)：Router、history、守卫、RouterLink / RouterView 与类型
- [状态管理](/guide/scaling-up/state-management)：`@actview/store` 与 SSR 状态恢复
- [服务端渲染](/guide/scaling-up/ssr)：VNode 序列化、水合与限制
- [内置组件：Suspense](/guide/built-ins/suspense)：懒加载的 fallback 行为
