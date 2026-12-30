import { describe, it, expect } from 'vitest'
import { createApp, onActivated, onDeactivated } from '@actview/runtime-dom'
import { reactive, nextTick } from '@actview/reactivity'
import { KeepAlive } from '@actview/components'

function mount(app: any) {
  const host = document.createElement('div')
  host.id = 'ka-host-' + Math.random().toString(36).slice(2)
  document.body.appendChild(host)
  createApp(app).mount('#' + host.id)
  return host
}

describe('KeepAlive activated / deactivated', () => {
  it('首次挂载触发 activated，缓存切换触发 deactivated/activated', async () => {
    const state = reactive({ view: 'a' })
    const log: string[] = []
    function A() {
      onActivated(() => log.push('a:activated'))
      onDeactivated(() => log.push('a:deactivated'))
      return <div>A</div>
    }
    function B() {
      onActivated(() => log.push('b:activated'))
      onDeactivated(() => log.push('b:deactivated'))
      return <div>B</div>
    }
    function App() {
      return (
        <KeepAlive>
          <component is={state.view === 'a' ? A : B} />
        </KeepAlive>
      )
    }

    mount(App)
    await nextTick()
    expect(log).toEqual(['a:activated'])

    state.view = 'b'
    await nextTick()
    expect(log).toContain('a:deactivated')
    expect(log).toContain('b:activated')

    state.view = 'a'
    await nextTick()
    expect(log.filter((v) => v === 'a:activated')).toHaveLength(2)
    expect(log).toContain('b:deactivated')
  })
})
