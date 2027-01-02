import { describe, expect, it, vi } from 'vitest'
import {
  computed,
  createApp,
  defineComponent,
  effectScope,
  isReactive,
  isRef,
  nextTick,
  reactive,
  ref,
} from 'actview'
import { jsx } from '@actview/jsx'
import {
  MutationType,
  applyPlugin,
  createPinia,
  defineStore,
  disposePinia,
  getActivePinia,
  getActiveStoreIds,
  getStore,
  resetAllStores,
  resetStore,
  setActivePinia,
  shouldHydrate,
  skipHydrate,
  storeToRefs,
} from '@actview/store'

describe('@actview/store', () => {
  it('setup store：ref / reactive / computed / action 与类型推导', () => {
    const useCounter = defineStore('setup-counter', () => {
      const count = ref(0)
      const nested = reactive({ label: 'a', list: [1] })
      const double = computed(() => count.value * 2)
      function inc() {
        count.value++
        return count.value
      }
      return { count, nested, double, inc }
    })

    const pinia = createPinia()
    setActivePinia(pinia)
    const store = useCounter()

    const count: number = store.count
    const double: number = store.double
    const next: number = store.inc()
    expect([count, double, next]).toEqual([0, 0, 1])
    expect(store.count).toBe(1)
    expect(store.double).toBe(2)
    expect(isRef(store.count)).toBe(false)
    expect(isReactive(store.nested)).toBe(true)
    expect(store.$state.count).toBe(1)
    expect(store.$state.nested.label).toBe('a')
    expect((store.$state as any).double).toBeUndefined()

    store.nested.list.push(2)
    expect(store.nested.list).toEqual([1, 2])

    // 同一 pinia 单例
    expect(useCounter()).toBe(store)

    // 不同 pinia 隔离
    setActivePinia(createPinia())
    const other = useCounter()
    expect(other).not.toBe(store)
    expect(other.count).toBe(0)
    expect(other.nested.list).toEqual([1])

    pinia.state.value['setup-counter'].nested.list.push(9)
    expect(store.nested.list).toEqual([1, 2, 9])
    expect(other.nested.list).toEqual([1])
  })

  it('setup store 的 $reset 会抛出明确错误', () => {
    const useS = defineStore('setup-reset-error', () => ({
      n: ref(0),
    }))
    setActivePinia(createPinia())
    const store = useS()
    expect(() => store.$reset()).toThrow(/does not implement \$reset/)
  })

  it('options store：state / getters / actions / this / $reset', async () => {
    const useCart = defineStore('options-cart', {
      state: () => ({
        items: [] as string[],
        count: 0,
        nested: { a: 1, b: 2 },
      }),
      getters: {
        total(state) {
          return state.count * 2
        },
        withThis(): number {
          return this.count + 1
        },
      },
      actions: {
        add(item: string) {
          this.items.push(item)
          this.count++
          return this.items.length
        },
        async addLater(item: string) {
          await Promise.resolve()
          this.add(item)
          return this.count
        },
      },
    })

    const pinia = createPinia()
    setActivePinia(pinia)
    const store = useCart()

    const total: number = store.total
    const withThis: number = store.withThis
    expect([total, withThis]).toEqual([0, 1])
    expect(store.add('a')).toBe(1)
    await expect(store.addLater('b')).resolves.toBe(2)
    expect(store.items).toEqual(['a', 'b'])
    expect(store.total).toBe(4)
    expect(store.withThis).toBe(3)

    store.$patch({ count: 5, nested: { a: 9 } } as any)
    expect(store.count).toBe(5)
    expect(store.nested).toEqual({ a: 9, b: 2 })

    store.$patch((state) => {
      state.count += 1
      state.items.push('c')
    })
    expect(store.count).toBe(6)
    expect(store.items).toEqual(['a', 'b', 'c'])

    store.$state = { items: ['x'], count: 10, nested: { a: 0, b: 0 } }
    expect(store.count).toBe(10)
    expect(store.items).toEqual(['x'])

    store.$reset()
    expect(store.count).toBe(0)
    expect(store.items).toEqual([])
    expect(store.nested).toEqual({ a: 1, b: 2 })
  })

  it('storeToRefs 只返回 state / getter，并保持可写', () => {
    const useS = defineStore('refs-store', () => {
      const count = ref(1)
      const double = computed(() => count.value * 2)
      function inc() {
        count.value++
      }
      return { count, double, inc }
    })
    setActivePinia(createPinia())
    const store = useS()
    const refs = storeToRefs(store)

    const countValue: number = refs.count.value
    const doubleValue: number = refs.double.value
    expect([countValue, doubleValue]).toEqual([1, 2])
    expect(isRef(refs.count)).toBe(true)
    expect(isRef(refs.double)).toBe(true)
    expect('inc' in refs).toBe(false)
    expect('$state' in refs).toBe(false)
    expect('$patch' in refs).toBe(false)

    refs.count.value = 10
    expect(store.count).toBe(10)
    expect(store.double).toBe(20)
    expect(refs.double.value).toBe(20)
  })

  it('$subscribe：direct / patch object / patch function 与退订', async () => {
    const useS = defineStore('subscribe-store', () => {
      const count = ref(0)
      const nested = reactive({ label: 'a' })
      return { count, nested }
    })
    const pinia = createPinia()
    setActivePinia(pinia)
    const store = useS()

    const seen: Array<[string, number]> = []
    const stop = store.$subscribe(
      (mutation, state) => {
        seen.push([mutation.type, state.count])
      },
      { flush: 'sync' },
    )

    store.count++
    expect(seen).toEqual([[MutationType.direct, 1]])

    store.$patch({ count: 2 })
    expect(seen).toEqual([
      [MutationType.direct, 1],
      [MutationType.patchObject, 2],
    ])

    store.$patch((state) => {
      state.count = 3
    })
    expect(seen[2]).toEqual([MutationType.patchFunction, 3])
    await nextTick()
    expect(seen).toHaveLength(3)

    store.nested.label = 'b'
    expect(seen.at(-1)).toEqual([MutationType.direct, 3])

    stop()
    store.count = 4
    expect(seen).toHaveLength(4)

    // 默认 flush 下，$patch 仍只触发一次，且不会与 watcher 回调重复。
    const seenDefault: string[] = []
    const stopDefault = store.$subscribe((mutation) => {
      seenDefault.push(mutation.type)
    })
    store.count = 5
    expect(seenDefault).toEqual([])
    await nextTick()
    expect(seenDefault).toEqual([MutationType.direct])

    store.$patch({ count: 6 })
    expect(seenDefault).toEqual([MutationType.direct, MutationType.patchObject])
    await nextTick()
    expect(seenDefault).toHaveLength(2)
    stopDefault()
  })

  it('$subscribe 支持自动清理、detached 与去重', async () => {
    const useS = defineStore('subscribe-cleanup', () => ({ n: ref(0) }))
    setActivePinia(createPinia())
    const store = useS()

    let calls = 0
    const scope = effectScope()
    scope.run(() => {
      store.$subscribe(
        () => {
          calls++
        },
        { flush: 'sync' },
      )
    })
    store.n++
    expect(calls).toBe(1)
    scope.stop()
    store.n++
    expect(calls).toBe(1)

    let detachedCalls = 0
    const detachedScope = effectScope()
    detachedScope.run(() => {
      store.$subscribe(
        () => {
          detachedCalls++
        },
        { flush: 'sync', detached: true },
      )
    })
    detachedScope.stop()
    store.n++
    expect(detachedCalls).toBe(1)

    let duplicateCalls = 0
    const callback = () => {
      duplicateCalls++
    }
    const stop1 = store.$subscribe(callback, { flush: 'sync' })
    const stop2 = store.$subscribe(callback, { flush: 'sync' })
    // 重复注册返回 noop，不会移除已存在的订阅。
    stop2()
    store.n++
    expect(duplicateCalls).toBe(1)
    stop1()
    store.n++
    expect(duplicateCalls).toBe(1)
  })

  it('$onAction：before / after / onError、异步与自动清理', async () => {
    const useS = defineStore('action-listener', () => {
      const n = ref(0)
      function inc() {
        n.value++
        return n.value
      }
      function fail() {
        throw new Error('boom')
      }
      async function incAsync(step: number) {
        await Promise.resolve()
        n.value += step
        return n.value
      }
      async function failAsync() {
        await Promise.resolve()
        throw new Error('async-boom')
      }
      return { n, inc, fail, incAsync, failAsync }
    })
    setActivePinia(createPinia())
    const store = useS()
    const events: any[] = []

    const stop = store.$onAction(
      ({ name, args, store: actionStore, after, onError }) => {
        events.push(['before', name, args, actionStore === store])
        after((result) => events.push(['after', name, result]))
        onError((error) =>
          events.push(['error', name, (error as Error).message]),
        )
      },
    )

    expect(store.inc()).toBe(1)
    expect(events).toEqual([
      ['before', 'inc', [], true],
      ['after', 'inc', 1],
    ])

    expect(() => store.fail()).toThrow('boom')
    expect(events[2]).toEqual(['before', 'fail', [], true])
    expect(events[3]).toEqual(['error', 'fail', 'boom'])

    const pending = store.incAsync(4)
    expect(events[4]).toEqual(['before', 'incAsync', [4], true])
    await expect(pending).resolves.toBe(5)
    expect(events[5]).toEqual(['after', 'incAsync', 5])

    await expect(store.failAsync()).rejects.toThrow('async-boom')
    expect(events[6][0]).toBe('before')
    expect(events[7]).toEqual(['error', 'failAsync', 'async-boom'])

    stop()
    store.inc()
    expect(events).toHaveLength(8)

    let scopedCalls = 0
    const scope = effectScope()
    scope.run(() => {
      store.$onAction(() => {
        scopedCalls++
      })
    })
    store.inc()
    expect(scopedCalls).toBe(1)
    scope.stop()
    store.inc()
    expect(scopedCalls).toBe(1)

    let detachedCalls = 0
    const detachedScope = effectScope()
    detachedScope.run(() => {
      store.$onAction(() => {
        detachedCalls++
      }, true)
    })
    detachedScope.stop()
    store.inc()
    expect(detachedCalls).toBe(1)
  })

  it('setup store 可通过 action helper 登记间接 action', () => {
    const useS = defineStore('action-helper', ({ action }) => {
      const n = ref(0)
      const inc = action(() => {
        n.value++
        return n.value
      }, 'increment')
      return { n, inc }
    })
    setActivePinia(createPinia())
    const store = useS()
    const names: string[] = []
    store.$onAction(({ name }) => names.push(name))
    expect(store.inc()).toBe(1)
    expect(names).toEqual(['increment'])
  })

  it('pinia.use 插件扩展 store，并在 app.use 后拿到 app', () => {
    const useS = defineStore('plugin-store', {
      state: () => ({ n: 1 }),
      actions: {
        inc() {
          this.n++
        },
      },
    })

    const pinia = createPinia()
    const app = createApp()
    const contexts: any[] = []
    pinia.use((context) => {
      contexts.push(context)
      return {
        greeting: computed(() => `hello ${context.store.$id}`),
        seenActions: Object.keys(context.options.actions).sort(),
      }
    })
    app.use(pinia)
    setActivePinia(pinia)
    const store = useS()
    expect((store as any).greeting).toBe('hello plugin-store')
    expect((store as any).seenActions).toEqual(['inc'])
    expect(contexts).toHaveLength(1)
    expect(contexts[0].pinia).toBe(pinia)
    expect(contexts[0].app).toBe(app)
    expect(contexts[0].store).toBe(store)
    expect(contexts[0].options.state).toBeTypeOf('function')
  })

  it('插件在 store 创建前生效；创建后注册不影响已有 store', () => {
    const useBefore = defineStore('plugin-before', () => ({ n: ref(1) }))
    const pinia = createPinia()
    pinia.use(({ store }) => ({ tag: `tag-${store.$id}` }))
    const store = useBefore(pinia)
    expect((store as any).tag).toBe('tag-plugin-before')

    const useAfter = defineStore('plugin-after', () => ({ n: ref(1) }))
    const created = useAfter(pinia)
    pinia.use(() => ({ late: true }))
    expect((created as any).late).toBeUndefined()
    expect((useAfter(pinia) as any).late).toBeUndefined()

    const useLate = defineStore('plugin-late', () => ({ n: ref(1) }))
    expect((useLate(pinia) as any).late).toBe(true)
  })

  it('setup store 插件之前注册、未 app.use 时也能应用', () => {
    const pinia = createPinia()
    pinia.use(({ store }) => ({ early: store.$id }))
    const useS = defineStore('plugin-early', () => ({ n: ref(0) }))
    const store = useS(pinia)
    expect((store as any).early).toBe('plugin-early')
    expect(pinia._a).toBeNull()
  })

  it('disposePinia / $dispose 的生命周期', () => {
    const useS = defineStore('dispose-store', () => {
      const n = ref(0)
      return { n }
    })
    const pinia = createPinia()
    setActivePinia(pinia)
    const store = useS()
    let subscriptions = 0
    store.$subscribe(() => subscriptions++, { flush: 'sync' })
    store.n++
    expect(subscriptions).toBe(1)

    store.$dispose()
    expect(pinia._s.has('dispose-store')).toBe(false)
    store.n++
    expect(subscriptions).toBe(1)

    // pinia 原生 $dispose 不删除根 state；再次 useStore 会恢复上次状态。
    const recreated = useS()
    expect(recreated).not.toBe(store)
    expect(recreated.n).toBe(2)

    disposePinia(pinia)
    expect(pinia._s.size).toBe(0)
    expect(pinia.state.value).toEqual({})
    expect(pinia._p).toEqual([])
    expect(() => useS()).toThrow(/销毁/)
  })

  it('getActivePinia / setActivePinia', () => {
    expect(setActivePinia(undefined)).toBeUndefined()
    expect(getActivePinia()).toBeUndefined()
    const pinia = createPinia()
    expect(setActivePinia(pinia)).toBe(pinia)
    expect(getActivePinia()).toBe(pinia)
    setActivePinia(undefined)
  })

  it('SSR / 持久化状态恢复：setup store、skipHydrate 与 options hydrate', () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const useSetup = defineStore('hydrate-setup', () => {
      const count = ref(0)
      const nested = reactive({ label: 'local', extra: false })
      const skipped = skipHydrate(ref('local'))
      return { count, nested, skipped }
    })
    pinia.state.value['hydrate-setup'] = {
      count: 5,
      nested: { label: 'server', extra: true },
      skipped: 'server',
    }
    const setupStore = useSetup()
    expect(setupStore.count).toBe(5)
    expect(setupStore.nested).toEqual({ label: 'server', extra: true })
    expect(setupStore.skipped).toBe('local')
    expect(shouldHydrate(skipHydrate({}))).toBe(false)
    expect(shouldHydrate({})).toBe(true)

    let initialSeen = -1
    const hydrate = vi.fn(
      (state: { count: number }, initial: { count: number }) => {
        initialSeen = initial.count
        state.count = initial.count + 1
      },
    )
    const useOptions = defineStore('hydrate-options', {
      state: () => ({ count: 0 }),
      hydrate,
    })
    pinia.state.value['hydrate-options'] = { count: 10 }
    const optionsStore = useOptions()
    expect(optionsStore.count).toBe(11)
    expect(hydrate).toHaveBeenCalledTimes(1)
    expect(initialSeen).toBe(10)

    const usePlain = defineStore('hydrate-plain', {
      state: () => ({ count: 0 }),
    })
    pinia.state.value['hydrate-plain'] = { count: 7 }
    expect(usePlain().count).toBe(7)
  })

  it('旧版 @actview/store API 兼容：applyPlugin / reset / 查询', () => {
    setActivePinia(undefined)
    const pluginEvents: any[] = []
    applyPlugin(({ id, state }) => {
      if (id === 'legacy-store') pluginEvents.push({ id, state })
    })

    let setupRuns = 0
    const useLegacy = defineStore('legacy-store', () => {
      setupRuns++
      const count = ref(0)
      function inc() {
        count.value++
      }
      return { count, inc }
    })

    const store = useLegacy()
    expect(setupRuns).toBe(1)
    expect(getActivePinia()).toBeTruthy()
    expect(getActiveStoreIds()).toContain('legacy-store')
    const context = getStore('legacy-store')
    expect(context?.id).toBe('legacy-store')
    expect(context?.state).toBe(store)
    expect(context?.state.inc).toBeTypeOf('function')
    expect(pluginEvents[0].id).toBe('legacy-store')
    expect(pluginEvents[0].state).toBe(store)

    store.inc()
    expect(store.count).toBe(1)
    resetStore('legacy-store')
    expect(getActiveStoreIds()).not.toContain('legacy-store')

    const recreated = useLegacy()
    expect(recreated).not.toBe(store)
    expect(recreated.count).toBe(0)
    expect(setupRuns).toBe(2)

    resetAllStores()
    expect(getActiveStoreIds()).not.toContain('legacy-store')
    expect(getStore('legacy-store')).toBeUndefined()
  })

  it('组件内通过应用 Context 隔离不同 app 的 pinia', async () => {
    const useS = defineStore('app-context-store', () => {
      const count = ref(0)
      function inc() {
        count.value++
      }
      return { count, inc }
    })
    const pinia1 = createPinia()
    const pinia2 = createPinia()
    const Counter = defineComponent(function Counter() {
      const store = useS()
      return () => jsx('div', { children: store.count })
    }, 'Counter')
    const app1 = createApp(Counter)
    const app2 = createApp(Counter)
    app1.use(pinia1)
    app2.use(pinia2)

    // 即使 active pinia 指向 app2，app1 内仍应通过 Context 拿到 app1 的 pinia。
    setActivePinia(pinia2)
    const host1 = document.createElement('div')
    const host2 = document.createElement('div')
    document.body.appendChild(host1)
    document.body.appendChild(host2)
    app1.mount(host1)
    app2.mount(host2)

    expect(host1.textContent).toBe('0')
    expect(host2.textContent).toBe('0')
    expect(pinia1._s.has('app-context-store')).toBe(true)
    expect(pinia2._s.has('app-context-store')).toBe(true)

    pinia1._s.get('app-context-store')!.inc()
    await nextTick()
    expect(host1.textContent).toBe('1')
    expect(host2.textContent).toBe('0')

    pinia2._s.get('app-context-store')!.inc()
    await nextTick()
    expect(host1.textContent).toBe('1')
    expect(host2.textContent).toBe('1')

    app1.unmount()
    app2.unmount()
    host1.remove()
    host2.remove()
  })
})
