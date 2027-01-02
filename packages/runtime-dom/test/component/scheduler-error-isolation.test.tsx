// ============================================================
// 调度器异常隔离（运行时集成）：
//   组件渲染 / post hook 抛错不阻断同轮其他更新；
//   handleError 已上报的错误不在调度器层重复记录；
//   异步 hook 拒绝只上报一次。
// ============================================================

import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  createApp,
  onMounted,
  onUpdated,
  onErrorCaptured,
} from '@actview/runtime-dom'
import { reactive, nextTick } from '@actview/reactivity'
import { ErrorBoundary } from '@actview/components'

let mountSeq = 0
function mount(component: any) {
  const host = document.createElement('div')
  host.id = 'se-host-' + mountSeq++
  document.body.appendChild(host)
  createApp(component).mount('#' + host.id)
  return host
}

afterEach(() => {
  vi.restoreAllMocks()
})

function throwBoom(message: string): string {
  throw new Error(message)
}

describe('调度器异常隔离', () => {
  it('调度更新中一个组件渲染抛错，不阻断同轮其他组件更新', async () => {
    const state = reactive({ boom: false, n: 0 })
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    function Bad() {
      return (
        <span class="bad">
          {state.boom ? throwBoom('update boom') : state.n}
        </span>
      )
    }
    function Good() {
      return <span class="good">{state.n}</span>
    }
    function App() {
      return (
        <div>
          <Bad />
          <Good />
        </div>
      )
    }

    const host = mount(App)
    state.boom = true
    state.n = 1
    await nextTick()

    expect(host.querySelector('.good')!.textContent).toBe('1')
    // handleError 已记录一次；调度器不应重复记录
    expect(spy).toHaveBeenCalledTimes(1)
    expect(String(spy.mock.calls[0][0])).toContain('组件渲染错误')
    expect(
      spy.mock.calls.some((args) => String(args[0]).includes('调度器')),
    ).toBe(false)
  })

  it('onUpdated 抛错不阻断其他组件的 onUpdated', async () => {
    const state = reactive({ n: 0 })
    const log: string[] = []
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    function Bad() {
      onUpdated(() => {
        throw new Error('updated boom')
      })
      return <span class="bad-updated">{state.n}</span>
    }
    function Good() {
      onUpdated(() => log.push('good-updated'))
      return <span class="good-updated">{state.n}</span>
    }
    function App() {
      return (
        <div>
          <Bad />
          <Good />
        </div>
      )
    }

    mount(App)
    state.n = 1
    await nextTick()

    expect(log).toEqual(['good-updated'])
    expect(spy).toHaveBeenCalledTimes(1)
    expect(String(spy.mock.calls[0][0])).toContain('hook:updated')
    expect(
      spy.mock.calls.some((args) => String(args[0]).includes('调度器')),
    ).toBe(false)
  })

  it('ErrorBoundary 捕获的错误不会在调度器层重复上报', async () => {
    const state = reactive({ boom: false })
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    function Bad() {
      return <span>{state.boom ? throwBoom('boundary boom') : 'ok'}</span>
    }
    function App() {
      return (
        <ErrorBoundary fallback={<b class="fallback">fallback</b>}>
          <Bad />
        </ErrorBoundary>
      )
    }

    const host = mount(App)
    state.boom = true
    await nextTick()

    expect(host.querySelector('.fallback')).not.toBeNull()
    expect(spy).not.toHaveBeenCalled()
  })

  it('onErrorCaptured 返回 false 后不再产生调度器层日志', async () => {
    const state = reactive({ boom: false })
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    function Bad() {
      return <span>{state.boom ? throwBoom('captured boom') : 'ok'}</span>
    }
    function App() {
      onErrorCaptured(() => false)
      return <Bad />
    }

    mount(App)
    state.boom = true
    await nextTick()

    expect(spy).not.toHaveBeenCalled()
  })

  it('异步 onMounted 拒绝只上报一次，不产生未处理拒绝', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    function App() {
      onMounted(async () => {
        throw new Error('async hook boom')
      })
      return <span>async-ok</span>
    }

    mount(App)
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(spy).toHaveBeenCalledTimes(1)
    expect(String(spy.mock.calls[0][0])).toContain('hook:mounted')
  })
})
