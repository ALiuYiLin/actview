import { describe, expect, it, vi } from 'vitest'
import {
  NavigationFailureType,
  START_LOCATION,
  createMemoryHistory,
  createRouter,
  isNavigationFailure,
  parseQuery,
  stringifyQuery,
} from '@actview/router'

const Empty = {} as any

describe('@actview/router 匹配与路径', () => {
  it('解析嵌套 / 静态 / 动态 / 可选 / 重复 / 自定义正则 / catch-all', () => {
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', name: 'home', component: Empty },
        {
          path: '/group',
          name: 'group',
          component: Empty,
          meta: { layout: true },
        },
        {
          path: '/group/item',
          name: 'groupItem',
          component: Empty,
        },
        { path: '/users/:id', name: 'user', component: Empty },
        // 故意把动态路由放在静态路由之前，验证静态路由优先。
        { path: '/users/:id/edit', name: 'userEdit', component: Empty },
        { path: '/users/new', name: 'newUser', component: Empty },
        { path: '/optional/:id?', name: 'optional', component: Empty },
        { path: '/multi/:ids+', name: 'multi', component: Empty },
        { path: '/num/:id(\\d+)', name: 'num', component: Empty },
        {
          path: '/admin',
          name: 'admin',
          component: Empty,
          meta: { requiresAuth: true },
          children: [
            {
              path: 'users',
              name: 'adminUsers',
              component: Empty,
              meta: { role: 'admin' },
            },
          ],
        },
        { path: '/:pathMatch(.*)*', name: 'notFound', component: Empty },
      ],
    })

    const home = router.resolve('/')
    expect(home.name).toBe('home')
    expect(home.matched).toHaveLength(1)

    const groupItem = router.resolve('/group/item')
    expect(groupItem.name).toBe('groupItem')
    expect(groupItem.matched).toHaveLength(1)
    expect(router.match('/group/item')?.[0].record.component).toBe(Empty)
    expect(router.match('/group')?.[0].record.component).toBe(Empty)
    expect(router.resolve('/group').name).toBe('group')

    expect(router.resolve('/users/new').name).toBe('newUser')
    expect(router.resolve('/users/42').name).toBe('user')
    expect(router.resolve('/users/42').params).toEqual({ id: '42' })
    expect(router.resolve('/users/42/edit').name).toBe('userEdit')

    const encoded = router.resolve('/users/a%20b')
    expect(encoded.params).toEqual({ id: 'a b' })
    expect(encoded.path).toBe('/users/a%20b')

    expect(router.resolve('/optional').name).toBe('optional')
    expect(router.resolve('/optional').params).toEqual({})
    expect(router.resolve('/optional/9').params).toEqual({ id: '9' })

    expect(router.resolve('/multi/a/b/c').params).toEqual({
      ids: ['a', 'b', 'c'],
    })
    expect(
      router.resolve({
        name: 'multi',
        params: { ids: ['x', 'y'] },
      }).path,
    ).toBe('/multi/x/y')

    expect(router.resolve('/num/123').name).toBe('num')
    expect(router.resolve('/num/123').params).toEqual({ id: '123' })
    expect(router.resolve('/num/abc').name).toBe('notFound')

    const nested = router.resolve('/admin/users')
    expect(nested.name).toBe('adminUsers')
    expect(nested.matched).toHaveLength(2)
    expect(nested.matched[0].path).toBe('/admin')
    expect(nested.matched[1].path).toBe('/admin/users')
    expect(nested.meta).toEqual({
      requiresAuth: true,
      role: 'admin',
    })
    expect(nested.matched[0].meta).toEqual({ requiresAuth: true })
    expect(nested.matched[1].meta).toEqual({
      requiresAuth: true,
      role: 'admin',
    })
    expect(router.resolve('/admin').name).toBe('admin')
    expect(router.resolve('/admin').matched).toHaveLength(1)

    const notFound = router.resolve('/unknown/route')
    expect(notFound.name).toBe('notFound')
    expect(notFound.params.pathMatch).toEqual(['unknown', 'route'])
  })

  it('命名路由、query / hash 与完整 fullPath', () => {
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', name: 'home', component: Empty },
        { path: '/users/:id', name: 'user', component: Empty },
        {
          path: '/items/:id?',
          name: 'items',
          component: Empty,
        },
      ],
    })

    const user = router.resolve({
      name: 'user',
      params: { id: 42 },
      query: { tab: 'profile', tag: ['a', 'b'] },
      hash: 'bio',
    })
    expect(user.name).toBe('user')
    expect(user.path).toBe('/users/42')
    expect(user.params).toEqual({ id: '42' })
    expect(user.query).toEqual({
      tab: 'profile',
      tag: ['a', 'b'],
    })
    expect(user.hash).toBe('#bio')
    expect(user.fullPath).toBe(
      '/users/42?tab=profile&tag=a&tag=b#bio',
    )

    const optional = router.resolve({ name: 'items' })
    expect(optional.path).toBe('/items')
    expect(optional.params).toEqual({})

    const value = router.resolve('/users/42?tab=posts#bio')
    expect(value.name).toBe('user')
    expect(value.query).toEqual({ tab: 'posts' })
    expect(value.hash).toBe('#bio')
    expect(value.fullPath).toBe('/users/42?tab=posts#bio')

    expect(() =>
      router.resolve({ name: 'user', params: {} }),
    ).toThrow(/缺少必需的路由参数 "id"/)
    expect(() =>
      router.resolve({ name: 'missing' }),
    ).toThrow(/找不到命名路由/)
  })

  it('相对路径解析与 query 工具', async () => {
    const router = createRouter({
      history: createMemoryHistory('/parent/child'),
      routes: [
        { path: '/parent/child', component: Empty },
        { path: '/parent/sibling', component: Empty },
        { path: '/parent/other', component: Empty },
      ],
    })

    await router.isReady()
    expect(router.resolve('sibling').path).toBe('/parent/sibling')
    expect(router.resolve('../other').path).toBe('/other')
    expect(router.resolve('/parent/other').path).toBe('/parent/other')

    expect(
      parseQuery('?a=1&b=hello+world&a=2&flag'),
    ).toEqual({
      a: ['1', '2'],
      b: 'hello world',
      flag: null,
    })
    expect(parseQuery('')).toEqual({})

    const query = {
      a: ['1', '2'],
      b: 'hello world',
      flag: null,
      ok: true,
      skip: undefined,
    }
    const serialized = stringifyQuery(query)
    expect(serialized).toBe(
      'a=1&a=2&b=hello+world&flag&ok=true',
    )
    expect(parseQuery(serialized)).toEqual({
      a: ['1', '2'],
      b: 'hello world',
      flag: null,
      ok: 'true',
    })

    const special = stringifyQuery({
      q: 'a&b=c#d?e',
    })
    expect(parseQuery(special)).toEqual({ q: 'a&b=c#d?e' })
  })

  it('addRoute / removeRoute / clearRoutes', () => {
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [{ path: '/', component: Empty }],
    })

    expect(router.hasRoute('dyn')).toBe(false)
    const remove = router.addRoute({
      path: '/dyn',
      name: 'dyn',
      component: Empty,
    })
    expect(router.hasRoute('dyn')).toBe(true)
    expect(router.resolve('/dyn').name).toBe('dyn')
    expect(router.getRoutes().some((record) => record.name === 'dyn')).toBe(
      true,
    )
    remove()
    expect(router.hasRoute('dyn')).toBe(false)
    expect(router.resolve('/dyn').matched).toHaveLength(0)

    router.addRoute({
      path: '/parent',
      name: 'parent',
      component: Empty,
    })
    router.addRoute('parent', {
      path: 'children',
      name: 'child',
      component: Empty,
    })
    expect(router.resolve('/parent/children').name).toBe('child')
    expect(router.resolve('/parent/children').matched).toHaveLength(2)

    router.removeRoute('parent')
    expect(router.hasRoute('child')).toBe(false)
    expect(router.resolve('/parent/children').matched).toHaveLength(0)

    router.clearRoutes()
    expect(router.getRoutes()).toEqual([])
    expect(router.resolve('/').matched).toHaveLength(0)
  })
})

describe('@actview/router 导航', () => {
  it('push / replace / back / forward，以及当前路由双形态访问', async () => {
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', name: 'home', component: Empty },
        { path: '/about', name: 'about', component: Empty },
        { path: '/users/:id', name: 'user', component: Empty },
      ],
    })

    expect(router.currentRoute.value).toBe(START_LOCATION)
    expect(router.currentRoute.value.path).toBe('/')
    expect(router.currentRoute.path).toBe('/')

    const first = await router.push('/about')
    expect(first).toBeUndefined()
    expect(router.currentRoute.value.path).toBe('/about')
    expect(router.currentRoute.path).toBe('/about')
    expect(router.currentRoute.value.name).toBe('about')
    expect(router.options.history.location).toBe('/about')

    const duplicate = await router.push('/about')
    expect(isNavigationFailure(duplicate)).toBe(true)
    expect(
      isNavigationFailure(duplicate, NavigationFailureType.duplicated),
    ).toBe(true)
    expect(duplicate!.to.path).toBe('/about')
    expect(duplicate!.from.path).toBe('/about')

    // force 可跳过重复导航检查
    const forced = await router.push({
      path: '/about',
      force: true,
    })
    expect(forced).toBeUndefined()

    const query = await router.replace({
      name: 'user',
      params: { id: '7' },
      query: { tab: 'posts' },
      hash: 'bio',
    })
    expect(query).toBeUndefined()
    expect(router.currentRoute.value.path).toBe('/users/7')
    expect(router.currentRoute.value.query).toEqual({ tab: 'posts' })
    expect(router.currentRoute.value.hash).toBe('#bio')
    expect(router.currentRoute.value.fullPath).toBe(
      '/users/7?tab=posts#bio',
    )
    expect(router.options.history.location).toBe(
      '/users/7?tab=posts#bio',
    )

    router.back()
    expect(router.currentRoute.value.path).toBe('/about')
    router.forward()
    expect(router.currentRoute.value.path).toBe('/users/7')

    await router.push('/missing')
    expect(router.currentRoute.value.matched).toHaveLength(0)
    expect(router.currentRoute.value.path).toBe('/missing')
  })

  it('beforeEach / beforeEnter / beforeResolve / afterEach 顺序与失败对象', async () => {
    const order: string[] = []
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', component: Empty },
        {
          path: '/target',
          component: Empty,
          beforeEnter: () => {
            order.push('beforeEnter')
          },
        },
        {
          path: '/blocked',
          component: Empty,
          beforeEnter: () => {
            order.push('beforeEnter')
            return false
          },
        },
      ],
    })

    const removeGlobal = router.beforeEach((to) => {
      order.push(`beforeEach:${to.path}`)
    })
    router.beforeResolve(() => {
      order.push('beforeResolve')
    })
    router.afterEach((to, _from, failure) => {
      order.push(
        `afterEach:${to.path}${failure ? `:${failure.type}` : ''}`,
      )
    })

    await router.push('/target')
    expect(order).toEqual([
      'beforeEach:/target',
      'beforeEnter',
      'beforeResolve',
      'afterEach:/target',
    ])

    order.length = 0
    const blocked = await router.push('/blocked')
    expect(
      isNavigationFailure(blocked, NavigationFailureType.aborted),
    ).toBe(true)
    expect(order).toEqual([
      'beforeEach:/blocked',
      'beforeEnter',
      `afterEach:/blocked:${NavigationFailureType.aborted}`,
    ])

    order.length = 0
    removeGlobal()
    await router.push({ path: '/target', force: true })
    expect(order).toEqual([
      'beforeEnter',
      'beforeResolve',
      'afterEach:/target',
    ])
  })

  it('守卫返回值与 next() 回调两种写法、异步与 void 放行', async () => {
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', component: Empty },
        { path: '/old', component: Empty },
        { path: '/new', component: Empty },
        { path: '/ok', component: Empty },
        { path: '/next-blocked', component: Empty },
        { path: '/void-ok', component: Empty },
      ],
    })

    const remove = router.beforeEach((to, _from, next) => {
      if (to.path === '/old') {
        next('/new')
        return
      }
      if (to.path === '/next-blocked') {
        setTimeout(() => next(false), 0)
        return
      }
      next()
    })

    await router.push('/old')
    expect(router.currentRoute.value.path).toBe('/new')

    const nextBlocked = await router.push('/next-blocked')
    expect(
      isNavigationFailure(
        nextBlocked,
        NavigationFailureType.aborted,
      ),
    ).toBe(true)
    expect(router.currentRoute.value.path).toBe('/new')

    await router.push('/ok')
    expect(router.currentRoute.value.path).toBe('/ok')
    remove()

    // 旧版 ActView 语义：不声明 next 参数、返回 void / 异步 void 视为放行。
    router.beforeEach(() => {})
    router.beforeEach(async () => {
      await Promise.resolve()
    })
    await router.push('/void-ok')
    expect(router.currentRoute.value.path).toBe('/void-ok')
  })

  it('守卫重定向、异步守卫、错误与 onError', async () => {
    const errorHandler = vi.fn()
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', component: Empty },
        { path: '/protected', component: Empty },
        { path: '/login', component: Empty },
        { path: '/error', component: Empty },
      ],
    })
    router.onError(errorHandler)

    router.beforeEach((to) => {
      if (to.path === '/protected') return '/login'
    })
    router.beforeEach((to) => {
      if (to.path === '/error') throw new Error('guard boom')
    })

    await router.push('/protected')
    expect(router.currentRoute.value.path).toBe('/login')

    await expect(router.push('/error')).rejects.toThrow('guard boom')
    expect(router.currentRoute.value.path).toBe('/login')
    expect(errorHandler).toHaveBeenCalledTimes(1)
    expect(errorHandler.mock.calls[0][0].message).toBe('guard boom')
    expect(errorHandler.mock.calls[0][1].path).toBe('/error')
    expect(errorHandler.mock.calls[0][2].path).toBe('/login')
  })

  it('后发起的导航会取消尚未完成的前一次导航', async () => {
    let release: (value: boolean) => void = () => {}
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', component: Empty },
        { path: '/slow', component: Empty },
        { path: '/fast', component: Empty },
      ],
    })
    router.beforeEach((to) => {
      if (to.path === '/slow') {
        return new Promise<boolean>((resolve) => {
          release = resolve
        })
      }
      return true
    })

    const slow = router.push('/slow')
    await Promise.resolve()
    const fast = await router.push('/fast')
    expect(fast).toBeUndefined()
    expect(router.currentRoute.value.path).toBe('/fast')

    release(true)
    const slowFailure = await slow
    expect(
      isNavigationFailure(
        slowFailure,
        NavigationFailureType.cancelled,
      ),
    ).toBe(true)
    expect(slowFailure!.from.path).toBe('/')
    expect(slowFailure!.to.path).toBe('/slow')
    expect(router.currentRoute.value.path).toBe('/fast')
  })

  it('isReady 等待首次导航，守卫阻止时 reject', async () => {
    let release: (value: boolean) => void = () => {}
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [{ path: '/', component: Empty }],
    })
    router.beforeEach(
      () =>
        new Promise<boolean>((resolve) => {
          release = resolve
        }),
    )

    const ready = router.isReady()
    expect(router.currentRoute.value).toBe(START_LOCATION)
    release(true)
    await expect(ready).resolves.toBeUndefined()
    expect(router.currentRoute.value.path).toBe('/')

    const blocked = createRouter({
      history: createMemoryHistory('/'),
      routes: [{ path: '/', component: Empty }],
    })
    blocked.beforeEach(() => false)
    await expect(blocked.isReady()).rejects.toBeTruthy()
    expect(blocked.currentRoute.value).toBe(START_LOCATION)
  })

  it('push 对象的 replace 与守卫重定向的 replace / state', async () => {
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', component: Empty },
        { path: '/a', component: Empty },
        { path: '/b', component: Empty },
        { path: '/c', component: Empty },
        { path: '/guard', component: Empty },
      ],
    })

    await router.push('/a')
    await router.push({ path: '/b', replace: true })
    expect(router.currentRoute.value.path).toBe('/b')

    router.beforeEach((to) => {
      if (to.path === '/guard') {
        return {
          path: '/c',
          replace: true,
          state: { from: 'guard' },
        }
      }
    })

    await router.push('/guard')
    expect(router.currentRoute.value.path).toBe('/c')
    expect(router.options.history.state).toMatchObject({
      from: 'guard',
    })

    // /a 被 replace 成 /b，/b 又被守卫重定向 replace 成 /c；
    // 后退应回到初始的 /，而不是 /a 或 /b。
    router.back()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(router.currentRoute.value.path).toBe('/')
  })
})

describe('@actview/router 重定向', () => {
  it('路由 redirect：字符串、query/hash 继承、redirectedFrom 与守卫', async () => {
    const order: string[] = []
    const router = createRouter({
      history: createMemoryHistory('/old?x=1#part'),
      routes: [
        { path: '/', component: Empty },
        {
          path: '/old',
          component: Empty,
          beforeEnter: () => {
            order.push('old-beforeEnter')
          },
          redirect: '/new',
        },
        {
          path: '/new',
          name: 'new',
          component: Empty,
          beforeEnter: () => {
            order.push('new-beforeEnter')
          },
        },
        { path: '/query-old', redirect: '/new?y=2' },
        {
          path: '/named-target/:id',
          name: 'namedTarget',
          component: Empty,
        },
        {
          path: '/name-old',
          redirect: { name: 'namedTarget', params: { id: '9' } },
        },
        {
          path: '/fn-old',
          redirect: (to) => ({
            path: '/new',
            query: { ...to.query, from: 'fn' },
            hash: '#fn',
          }),
        },
      ],
    })

    router.beforeEach((to) => {
      order.push(`global:${to.path}`)
    })

    await router.push('/old?x=1#part')
    expect(router.currentRoute.value.path).toBe('/new')
    expect(router.currentRoute.value.name).toBe('new')
    expect(router.currentRoute.value.query).toEqual({ x: '1' })
    expect(router.currentRoute.value.hash).toBe('#part')
    expect(router.currentRoute.value.redirectedFrom?.path).toBe('/old')
    expect(order).toEqual(['global:/new', 'new-beforeEnter'])

    // redirect 字符串自带 query 时覆盖原 query
    await router.push('/query-old?x=1')
    expect(router.currentRoute.value.path).toBe('/new')
    expect(router.currentRoute.value.query).toEqual({ y: '2' })

    await router.push('/name-old')
    expect(router.currentRoute.value.path).toBe('/named-target/9')
    expect(router.currentRoute.value.name).toBe('namedTarget')
    expect(router.currentRoute.value.params).toEqual({ id: '9' })
    expect(router.currentRoute.value.redirectedFrom?.path).toBe(
      '/name-old',
    )

    await router.push('/fn-old?a=1')
    expect(router.currentRoute.value.query).toEqual({
      a: '1',
      from: 'fn',
    })
    expect(router.currentRoute.value.hash).toBe('#fn')
  })

  it('循环重定向会报错', async () => {
    const router = createRouter({
      history: createMemoryHistory('/'),
      routes: [
        { path: '/', component: Empty },
        { path: '/a', redirect: '/b' },
        { path: '/b', redirect: '/a' },
      ],
    })

    await expect(router.push('/a')).rejects.toThrow(/无限重定向/)
    expect(router.currentRoute.value.path).toBe('/')
  })
})
