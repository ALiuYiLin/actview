// ============================================================
// 组件 props 传 ref（Vue render 函数语义：不自动解包）
// ============================================================

import { describe, it, expect } from 'vitest'
import { createApp } from '@actview/runtime-dom'
import { ref, nextTick, type Ref } from '@actview/reactivity'

let mountSeq = 0
function mount(component: any) {
  const host = document.createElement('div')
  host.id = 'props-ref-host-' + mountSeq++
  document.body.appendChild(host)
  createApp(component).mount('#' + host.id)
  return host
}

describe('组件 props 传 ref', () => {
  it('子组件收到 ref 本体，读取 .value 保持响应', async () => {
    const count = ref(0)
    let childRenders = 0
    function Child(props: { n: Ref<number> }) {
      return (
        <span>
          {(() => {
            childRenders++
            return props.n.value
          })()}
        </span>
      )
    }
    function App() {
      return <Child n={count} />
    }
    const host = mount(App)
    expect(host.querySelector('span')!.textContent).toBe('0')
    count.value = 5
    await nextTick()
    expect(host.querySelector('span')!.textContent).toBe('5')
    expect(childRenders).toBe(2)
  })

  it('父组件显式读取 .value 传值同样保持响应', async () => {
    const count = ref(0)
    function Child(props: { n: number }) {
      return <span>{props.n}</span>
    }
    function App() {
      return <Child n={count.value} />
    }
    const host = mount(App)
    expect(host.querySelector('span')!.textContent).toBe('0')
    count.value = 7
    await nextTick()
    expect(host.querySelector('span')!.textContent).toBe('7')
  })
})
