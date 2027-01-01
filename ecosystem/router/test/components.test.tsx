import { describe, expect, it, vi } from 'vitest'
import {
  Suspense,
  createApp,
  defineComponent,
  nextTick,
  renderToStringAsync,
} from 'actview'
import {
  RouterLink,
  RouterView,
  createMemoryHistory,
  createRouter,
  routeContext,
  routerContext,
  useRoute,
  useRouter,
} from '@actview/router'

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

let mountSeq = 0
function mount(component: any) {
  const host = document.createElement('div')
  host.id = 'router-host-' + mountSeq++
  document.body.appendChild(host)
  createApp(component).mount('#' + host.id)
  return host
}

function collectText(el: any): string {
  if (el == null) return ''
  if (el.nodeType === 3) return el.textContent ?? ''
  return Array.from(el.childNodes).map(collectText).join('')
}

describe('@actview/router 组件', () => {
  it('RouterView 渲染、RouterLink 跳转、动态参数与 back', async () => {
    function Home() {
      return <div class="page home">Home page</div>
    }
    function About() {
      return <div class="page about">About page</div>
    }
    function User(props: { params: Record<string, string> }) {
      return <div class="page user">User: {props.params.id}</div>
    }

    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', component: Home },
        { path: '/about', component: About },
        { path: '/user/:id', component: User },
      ],
    })

    function App() {
      return (
        <div class="router-app">
          <nav>
            <RouterLink to="/">Home</RouterLink>
            <RouterLink to="/about">About</RouterLink>
          </nav>
          <RouterView />
        </div>
      )
    }

    const host = mount(App)
    expect(collectText(host)).toContain('Home page')

    await router.push('/about')
    await nextTick()
    expect(collectText(host)).toContain('About page')

    await router.push('/user/42')
    await nextTick()
    expect(collectText(host)).toContain('User: 42')

    router.back()
    await nextTick()
    expect(collectText(host)).toContain('About page')

    const anchors = host.querySelectorAll('a')
    expect(anchors[0].getAttribute('href')).toBe('/')
    anchors[0].dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      }),
    )
    await nextTick()
    expect(collectText(host)).toContain('Home page')
  })

  it('RouterLink：active / exact-active、aria-current、class 合并与点击守卫', async () => {
    function Home() {
      return <div>Home page</div>
    }
    function About() {
      return (
        <div>
          About page <RouterView />
        </div>
      )
    }
    function Team() {
      return <div>Team page</div>
    }
    function Manual() {
      return <div>Manual page</div>
    }

    const router = createRouter({
      history: createMemoryHistory('/about'),
      routes: [
        { path: '/', component: Home },
        {
          path: '/about',
          component: About,
          children: [{ path: 'team', component: Team }],
        },
        { path: '/manual', component: Manual },
      ],
    })

    let clicks = 0
    let preventNext = false
    const onAboutClick = (e: MouseEvent) => {
      clicks++
      if (preventNext) e.preventDefault()
    }

    function App() {
      return (
        <div>
          <RouterLink
            to="/"
            data-testid="home"
            activeClass="is-active"
            exactActiveClass="is-exact"
          >
            Home
          </RouterLink>
          <RouterLink
            to="/about"
            data-testid="about"
            activeClass="is-active"
            exactActiveClass="is-exact"
            class="nav-link"
            onClick={onAboutClick}
          >
            About
          </RouterLink>
          <RouterLink to="/about/team" data-testid="team">
            Team
          </RouterLink>
          <RouterLink
            to={{ path: '/about/team', query: { tab: 'members' } }}
            data-testid="query-team"
            ariaCurrentValue="location"
          >
            Team query
          </RouterLink>
          <RouterLink to="/manual" data-testid="manual">
            Manual
          </RouterLink>
          <RouterView />
        </div>
      )
    }

    const host = mount(App)
    const home = host.querySelector(
      '[data-testid="home"]',
    ) as HTMLAnchorElement
    const about = host.querySelector(
      '[data-testid="about"]',
    ) as HTMLAnchorElement
    const team = host.querySelector(
      '[data-testid="team"]',
    ) as HTMLAnchorElement
    const queryTeam = host.querySelector(
      '[data-testid="query-team"]',
    ) as HTMLAnchorElement
    const manual = host.querySelector(
      '[data-testid="manual"]',
    ) as HTMLAnchorElement

    // 初始 /about
    expect(home.className).not.toContain('is-active')
    expect(about.className).toContain('nav-link')
    expect(about.className).toContain('is-active')
    expect(about.className).toContain('is-exact')
    expect(about.getAttribute('aria-current')).toBe('page')
    expect(team.className).not.toContain('is-active')
    expect(manual.getAttribute('href')).toBe('/manual')

    // 跳到子路径：父级 active 但不再 exact
    await router.push('/about/team')
    await nextTick()
    expect(about.className).toContain('is-active')
    expect(about.className).not.toContain('is-exact')
    expect(about.getAttribute('aria-current')).toBeNull()
    expect(team.className).toContain('router-link-active')
    expect(team.className).toContain('router-link-exact-active')
    expect(team.getAttribute('aria-current')).toBe('page')

    // query 不同不影响基于 record / params 的 exact-active
    expect(queryTeam.className).toContain(
      'router-link-exact-active',
    )
    expect(queryTeam.getAttribute('aria-current')).toBe('location')

    // 自定义 onClick 被调用；不阻止默认行为时仍导航
    about.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      }),
    )
    await nextTick()
    expect(clicks).toBe(1)
    expect(router.currentRoute.value.path).toBe('/about')

    // 用户 preventDefault 时不导航
    await router.push('/manual')
    await nextTick()
    preventNext = true
    about.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      }),
    )
    await nextTick()
    expect(clicks).toBe(2)
    expect(router.currentRoute.value.path).toBe('/manual')

    preventNext = false
    about.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      }),
    )
    await nextTick()
    expect(router.currentRoute.value.path).toBe('/about')
  })

  it('嵌套路由：children + 嵌套 RouterView + 参数', async () => {
    function User(props: { params: Record<string, string> }) {
      return (
        <div class="user">
          User {props.params.id} <RouterView />
        </div>
      )
    }
    function Profile() {
      return <div class="profile">Profile</div>
    }
    function Posts() {
      return <div class="posts">Posts</div>
    }

    const router = createRouter({
      history: createMemoryHistory('/user/1/profile'),
      routes: [
        {
          path: '/user/:id',
          component: User,
          children: [
            { path: 'profile', component: Profile },
            { path: 'posts', component: Posts },
          ],
        },
      ],
    })

    function App() {
      return <RouterView />
    }

    const host = mount(App)
    await nextTick()
    expect(collectText(host)).toContain('User 1')
    expect(collectText(host)).toContain('Profile')

    await router.push('/user/2/posts')
    await nextTick()
    expect(collectText(host)).toContain('User 2')
    expect(collectText(host)).toContain('Posts')
    expect(collectText(host)).not.toContain('Profile')
  })

  it('component 为懒加载函数时通过 lazy 与 Suspense 渲染', async () => {
    function LazyComp() {
      return <div class="lazy">Lazy loaded</div>
    }
    const loader = vi.fn(() =>
      Promise.resolve({ default: LazyComp }),
    )

    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [{ path: '/', component: loader }],
    })

    function App() {
      return (
        <Suspense fallback={<div class="loading">loading</div>}>
          <RouterView />
        </Suspense>
      )
    }

    const host = mount(App)
    await flush()
    expect(loader).toHaveBeenCalledTimes(1)
    expect(collectText(host)).toContain('Lazy loaded')
  })

  it('props 配置：默认注入、true / false / 对象 / 函数与 RouterView attrs', async () => {
    const seen: Record<string, any> = {}

    function AutoPage(props: any) {
      seen.auto = props
      return <div>Auto</div>
    }
    function ParamsPage(props: any) {
      seen.params = props
      return <div>Params</div>
    }
    function NonePage(props: any) {
      seen.none = props
      return <div>None</div>
    }
    function StaticPage(props: any) {
      seen.static = props
      return <div>Static</div>
    }
    function FnPage(props: any) {
      seen.fn = props
      return <div>Fn</div>
    }

    const router = createRouter({
      history: createMemoryHistory('/auto/1'),
      routes: [
        {
          path: '/auto/:id',
          component: AutoPage,
          meta: { title: 'auto' },
        },
        {
          path: '/params/:id',
          component: ParamsPage,
          props: true,
        },
        {
          path: '/none/:id',
          component: NonePage,
          props: false,
        },
        {
          path: '/static',
          component: StaticPage,
          props: { from: 'route' },
        },
        {
          path: '/fn/:id',
          component: FnPage,
          props: (route: any) => ({
            id: route.params.id,
            extra: 'x',
          }),
        },
      ],
    })

    function App() {
      return (
        <RouterView data-view="main">
          <span class="fallback">Fallback</span>
        </RouterView>
      )
    }

    const host = mount(App)
    await nextTick()
    expect(seen.auto.path).toBe('/auto/1')
    expect(seen.auto.params).toEqual({ id: '1' })
    expect(seen.auto.query).toEqual({})
    expect(seen.auto.hash).toBe('')
    expect(seen.auto.meta).toEqual({ title: 'auto' })
    expect(seen.auto.route.path).toBe('/auto/1')
    expect(seen.auto['data-view']).toBe('main')
    expect('children' in seen.auto).toBe(false)

    await router.push('/params/2')
    await nextTick()
    expect(seen.params.id).toBe('2')
    expect(seen.params.path).toBeUndefined()
    expect(seen.params['data-view']).toBe('main')

    await router.push('/none/3')
    await nextTick()
    expect(seen.none.id).toBeUndefined()
    expect(seen.none.path).toBeUndefined()
    expect(seen.none['data-view']).toBe('main')

    await router.push('/static')
    await nextTick()
    expect(seen.static.from).toBe('route')

    await router.push('/fn/4')
    await nextTick()
    expect(seen.fn.id).toBe('4')
    expect(seen.fn.extra).toBe('x')

    // 未匹配时渲染 RouterView 的 children 作为 fallback
    await router.push('/missing')
    await nextTick()
    expect(collectText(host)).toContain('Fallback')
  })

  it('命名视图与 RouterView fallback', async () => {
    function Main() {
      return <main>Main</main>
    }
    function Sidebar() {
      return <aside>Sidebar</aside>
    }

    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', component: Main },
        {
          path: '/named',
          components: { default: Main, sidebar: Sidebar },
        },
      ],
    })

    function App() {
      return (
        <div>
          <RouterView name="sidebar">
            <span class="sidebar-fallback">No sidebar</span>
          </RouterView>
          <RouterView />
        </div>
      )
    }

    const host = mount(App)
    await router.push('/named')
    await nextTick()
    expect(collectText(host)).toContain('Sidebar')
    expect(collectText(host)).toContain('Main')
    expect(collectText(host)).not.toContain('No sidebar')
  })

  it('app.use 后 useRouter / useRoute 使用应用 Context，并与 currentRouter 隔离', async () => {
    function APage() {
      return <div>Page A</div>
    }
    function BPage() {
      return <div>Page B</div>
    }
    function APageTwo() {
      return <div>Page A two</div>
    }

    const routerA = createRouter({
      history: createMemoryHistory('/a'),
      routes: [
        { path: '/a', component: APage },
        { path: '/two', component: APageTwo },
      ],
    })
    const routerB = createRouter({
      history: createMemoryHistory('/b'),
      routes: [{ path: '/b', component: BPage }],
    })

    const SharedApp = defineComponent(function () {
      const router = useRouter()
      const route = useRoute()
      return () => (
        <div>
          <span class="path">{route.path}</span>
          <span class="router-name">{router === routerA ? 'A' : 'B'}</span>
          <RouterView />
        </div>
      )
    }, 'SharedApp')

    const appA = createApp(SharedApp)
    const appB = createApp(SharedApp)
    appA.use(routerA)
    appB.use(routerB)

    const hostA = document.createElement('div')
    const hostB = document.createElement('div')
    document.body.appendChild(hostA)
    document.body.appendChild(hostB)
    appA.mount(hostA)
    appB.mount(hostB)

    try {
      // currentRouter 指向后创建的 routerB；appA 必须通过 Context 拿到 routerA。
      expect(hostA.querySelector('.path')!.textContent).toBe('/a')
      expect(hostA.querySelector('.router-name')!.textContent).toBe('A')
      expect(collectText(hostA)).toContain('Page A')
      expect(hostB.querySelector('.path')!.textContent).toBe('/b')
      expect(hostB.querySelector('.router-name')!.textContent).toBe('B')
      expect(collectText(hostB)).toContain('Page B')

      // 通过 Context 拿到的是正确 router
      await routerA.push('/two')
      await nextTick()
      expect(hostA.querySelector('.path')!.textContent).toBe('/two')
      expect(collectText(hostA)).toContain('Page A two')
      expect(hostB.querySelector('.path')!.textContent).toBe('/b')
      expect(collectText(hostB)).toContain('Page B')

      await routerB.push('/b')
      await nextTick()
      expect(hostB.querySelector('.path')!.textContent).toBe('/b')
    } finally {
      appA.unmount()
      appB.unmount()
      hostA.remove()
      hostB.remove()
    }
  })

  it('SSR：通过 routerContext / routeContext Provider 渲染', async () => {
    function UserPage() {
      const route = useRoute()
      return (
        <div>
          SSR User {route.params.id} / {route.query.tab}
        </div>
      )
    }

    function SsrApp() {
      const route = useRoute()
      return (
        <div>
          <p>path: {route.fullPath}</p>
          <RouterView />
        </div>
      )
    }

    const router = createRouter({
      history: createMemoryHistory('/users/7?tab=posts'),
      routes: [{ path: '/users/:id', component: UserPage }],
    })

    // 故意创建一个后置的 decoy，使 currentRouter 指向它；
    // SSR 仍应通过 Provider 使用传入的 router。
    createRouter({
      history: createMemoryHistory('/'),
      routes: [{ path: '/', component: UserPage }],
    })

    await router.isReady()
    const html = await renderToStringAsync(
      <routerContext.Provider value={router}>
        <routeContext.Provider value={router.currentRoute}>
          <SsrApp />
        </routeContext.Provider>
      </routerContext.Provider>,
    )

    expect(html).toContain('path: <!-- -->/users/7?tab=posts')
    expect(html).toContain('SSR User <!-- -->7<!-- --> / <!-- -->posts')
  })
})
