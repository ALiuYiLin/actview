// ============================================================
// createApp 应用实例 API
//   mount options / use / setContext / config / unmount
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import { nextTick } from '@actview/reactivity'
import {
  createApp,
  createContext,
  onUnmounted,
  useContext,
  type App,
} from '@actview/runtime-dom'

let seq = 0
function makeHost() {
  const host = document.createElement('div')
  host.id = 'app-api-' + seq++
  document.body.appendChild(host)
  return host
}

describe('createApp 应用实例', () => {
  it('mount 接受 Element，unmount 清理根 DOM、组件钩子和应用清理函数', async () => {
    let unmounted = false
    function App() {
      onUnmounted(() => {
        unmounted = true
      })
      return <div class="app-root">hello</div>
    }

    const cleanup = vi.fn()
    const host = makeHost()
    const app = createApp(App)
    app.onUnmount(cleanup)
    app.mount(host)

    expect(host.querySelector('.app-root')?.textContent).toBe('hello')

    app.unmount()
    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(host.querySelector('.app-root')).toBeNull()
    await nextTick()
    expect(unmounted).toBe(true)
    host.remove()
  })

  it('use 支持函数插件与对象插件、透传参数、去重，并提供应用级 Context', () => {
    const TokenContext = createContext<string | undefined>(undefined)
    const ObjectTokenContext = createContext<string | undefined>(undefined)
    const calls: string[] = []
    function plugin(app: App, options: { token: string }) {
      calls.push(options.token)
      app.setContext(TokenContext, options.token)
    }
    const objectPlugin = {
      install(app: App, value: string) {
        app.setContext(ObjectTokenContext, value)
      },
    }
    function Child() {
      const token = useContext(TokenContext)
      return <em>{token}</em>
    }
    function App() {
      const token = useContext(TokenContext)
      const objectToken = useContext(ObjectTokenContext)
      return (
        <span class="tokens">
          {token}:{objectToken}:<Child />
        </span>
      )
    }

    const host = makeHost()
    const app = createApp(App)
    const returned = app
      .use(plugin, { token: 'one' })
      .use(plugin, { token: 'two' })
      .use(objectPlugin, 'three')
    expect(returned).toBe(app)
    expect(calls).toEqual(['one'])

    app.mount(host)
    expect(host.querySelector('.tokens')?.textContent).toBe('one:three:one')
    app.unmount()
    host.remove()
  })

  it('config.errorHandler 接管未被捕获的渲染错误', () => {
    function boom(): string {
      throw new Error('render failed')
    }
    function App() {
      return <span>{boom()}</span>
    }

    const handler = vi.fn()
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {})
    const host = makeHost()
    const app = createApp(App)
    app.config.errorHandler = handler
    app.mount(host)

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0]).toBeInstanceOf(Error)
    expect(handler.mock.calls[0][2]).toBe('render')
    expect(consoleError).not.toHaveBeenCalled()

    consoleError.mockRestore()
    host.remove()
  })

  it('createApp 的 rootProps 传入根组件', () => {
    function App(props: { message: string }) {
      return <p class="root-props">{props.message}</p>
    }
    const host = makeHost()
    createApp(App, { message: 'from root props' }).mount(host)
    expect(host.querySelector('.root-props')?.textContent).toBe(
      'from root props',
    )
    host.remove()
  })
})
