// ============================================================
// Vue 3 lifecycle 语义回归：
//   - hook 内 currentInstance
//   - beforeUpdate
//   - mounted/updated post-render 队列
//   - render 期间禁止注册 hook
//   - onErrorCaptured 只捕获子级事件、参数、错误隔离
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import {
  createApp,
  defineComponent,
  getCurrentInstance,
  onBeforeMount,
  onMounted,
  onBeforeUpdate,
  onUpdated,
  onBeforeUnmount,
  onUnmounted,
  onErrorCaptured,
  onServerPrefetch,
} from '@actview/runtime-dom'
import { render, unmount } from '@actview/runtime-dom'
import { renderToString } from '@actview/server-renderer'
import { reactive, nextTick, onScopeDispose } from '@actview/reactivity'

function mount(app: any) {
  const host = document.createElement('div')
  host.id = 'lv-host-' + Math.random().toString(36).slice(2)
  document.body.appendChild(host)
  createApp(app).mount('#' + host.id)
  return host
}

describe('Vue lifecycle semantics', () => {
  it('所有 hook 内的 getCurrentInstance 指向所属实例', async () => {
    const state = reactive({ n: 0, show: true })
    let setupInstance: any = null
    const seen: Array<[string, any]> = []
    function Child() {
      setupInstance = getCurrentInstance()
      onBeforeMount(() => seen.push(['beforeMount', getCurrentInstance()]))
      onMounted(() => seen.push(['mounted', getCurrentInstance()]))
      onBeforeUpdate(() => seen.push(['beforeUpdate', getCurrentInstance()]))
      onUpdated(() => seen.push(['updated', getCurrentInstance()]))
      onBeforeUnmount(() => seen.push(['beforeUnmount', getCurrentInstance()]))
      onUnmounted(() => seen.push(['unmounted', getCurrentInstance()]))
      return <span>{state.n}</span>
    }
    function App() {
      return <div>{state.show ? <Child /> : null}</div>
    }

    mount(App)
    await nextTick()
    state.n = 1
    await nextTick()
    state.show = false
    await nextTick()

    expect(seen.map(([name]) => name)).toEqual([
      'beforeMount',
      'mounted',
      'beforeUpdate',
      'updated',
      'beforeUnmount',
      'unmounted',
    ])
    for (const [, inst] of seen) {
      expect(inst).toBe(setupInstance)
    }
  })

  it('mounted / updated 进入 post-render 队列', async () => {
    const state = reactive({ n: 0 })
    let mounted = 0
    let updated = 0
    function App() {
      onMounted(() => mounted++)
      onUpdated(() => updated++)
      return <span>{state.n}</span>
    }

    mount(App)
    expect(mounted).toBe(0)
    await nextTick()
    expect(mounted).toBe(1)

    state.n = 1
    expect(updated).toBe(0)
    await nextTick()
    expect(updated).toBe(1)
  })

  it('onBeforeUpdate 首次挂载不触发，更新时先于 onUpdated', async () => {
    const state = reactive({ n: 0 })
    const log: string[] = []
    function App() {
      onBeforeUpdate(() => log.push('beforeUpdate'))
      onUpdated(() => log.push('updated'))
      return <span>{state.n}</span>
    }

    mount(App)
    await nextTick()
    expect(log).toEqual([])

    state.n = 1
    await nextTick()
    expect(log).toEqual(['beforeUpdate', 'updated'])
  })

  it('render 期间注册生命周期 hook 会被拒绝，不会每次渲染重复注册', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let renders = 0
    let mounted = 0
    const App = defineComponent({
      setup() {
        return () => {
          renders++
          onMounted(() => mounted++)
          return <div>{renders}</div>
        }
      },
    })

    mount(App)
    await nextTick()
    expect(mounted).toBe(0)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('mounted'))
    warn.mockRestore()
  })

  it('onErrorCaptured 捕获子组件 hook 错误并传入实例与阶段', async () => {
    let captured: any = null
    let failedInstance: any = null
    let info = ''
    let childInstance: any = null
    let secondHookRan = false

    function Bad() {
      childInstance = getCurrentInstance()
      onMounted(() => {
        throw new Error('hook boom')
      })
      onMounted(() => {
        secondHookRan = true
      })
      return <div />
    }
    function Parent() {
      onErrorCaptured((err, instance, hookInfo) => {
        captured = err
        failedInstance = instance
        info = hookInfo
        return false
      })
      return <Bad />
    }

    mount(Parent)
    await nextTick()
    expect(captured).toBeInstanceOf(Error)
    expect(captured.message).toBe('hook boom')
    expect(failedInstance).toBe(childInstance)
    expect(info).toBe('hook:mounted')
    expect(secondHookRan).toBe(true)
  })

  it('组件自身 onErrorCaptured 不捕获自身渲染错误', () => {
    let selfCaptured = false
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const Bad = defineComponent(function () {
      onErrorCaptured(() => {
        selfCaptured = true
        return false
      })
      return () => {
        throw new Error('self boom')
      }
    })

    expect(() => mount(Bad)).toThrow('self boom')
    expect(selfCaptured).toBe(false)
    spy.mockRestore()
  })

  it('父子卸载顺序：beforeUnmount 父→子，unmounted 子→父（post 队列）', async () => {
    const log: string[] = []
    function Child() {
      onBeforeUnmount(() => log.push('child:beforeUnmount'))
      onUnmounted(() => log.push('child:unmounted'))
      return <span>child</span>
    }
    function Parent() {
      onBeforeUnmount(() => log.push('parent:beforeUnmount'))
      onUnmounted(() => log.push('parent:unmounted'))
      return (
        <div>
          <Child />
        </div>
      )
    }
    const host = document.createElement('div')
    document.body.appendChild(host)
    const vnode = {
      $$typeof: Symbol.for('actview.element'),
      type: Parent,
      key: null,
      ref: null,
      props: {},
    }
    render(vnode, host)
    unmount(vnode, host)
    await nextTick()
    expect(log).toEqual([
      'parent:beforeUnmount',
      'child:beforeUnmount',
      'child:unmounted',
      'parent:unmounted',
    ])
    host.remove()
  })

  it('SSR：onMounted 不注册，serverPrefetch 中可获取 SSR 实例', () => {
    const log: string[] = []
    function App() {
      onMounted(() => log.push('mounted'))
      onServerPrefetch(() => {
        log.push('prefetch')
        expect(getCurrentInstance()).not.toBeNull()
      })
      return <div>hi</div>
    }
    const html = renderToString(<App />)
    expect(html).toContain('hi')
    expect(log).toEqual(['prefetch'])
  })

  it('beforeUnmount 抛错不会跳过 scope.stop 与 onUnmounted', async () => {
    let captured = ''
    let disposed = false
    let unmounted = false
    function Child() {
      onScopeDispose(() => {
        disposed = true
      })
      onBeforeUnmount(() => {
        throw new Error('bum boom')
      })
      onUnmounted(() => {
        unmounted = true
      })
      return <span>child</span>
    }
    function Parent() {
      onErrorCaptured((err) => {
        captured = (err as Error).message
        return false
      })
      return (
        <div>
          <Child />
        </div>
      )
    }

    const host = document.createElement('div')
    document.body.appendChild(host)
    const vnode = {
      $$typeof: Symbol.for('actview.element'),
      type: Parent,
      key: null,
      ref: null,
      props: {},
    }
    render(vnode, host)
    unmount(vnode, host)
    await nextTick()

    expect(captured).toBe('bum boom')
    expect(disposed).toBe(true)
    expect(unmounted).toBe(true)
    host.remove()
  })
})
