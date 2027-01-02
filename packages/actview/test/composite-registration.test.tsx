// ============================================================
// useCompositeItem 注册的 watch 桥接验收（显式 ref 用户态模式）
//   watch(elementRef, flush:'sync') 观察元素替换：
//   null→元素（挂载注册）/ 元素→新元素（换标签重注册）
//   卸载在 onBeforeUnmount 主动注销（scope 先停、DOM ref 后置 null，
//   不能依赖组件内 watch 收到卸载 null）
// 运行：pnpm exec vitest run test/composite-registration.test.tsx
// ============================================================

import { describe, it, expect } from 'vitest'
import {
  createApp,
  onBeforeUnmount,
  reactive,
  ref,
  watch,
  type Ref,
} from 'actview'

// useCompositeItem 注册模式：组件把显式 ref 挂在根元素上，watch 驱动注册/注销
function useCompositeItem(
  elementRef: Ref<HTMLElement | null>,
  register: (el: HTMLElement) => void,
  unregister: (el: HTMLElement) => void,
) {
  watch(
    elementRef,
    (el, prevEl) => {
      if (prevEl && prevEl !== el) unregister(prevEl)
      if (el) register(el)
    },
    { flush: 'sync' },
  )
  // 卸载清理必须主动做：组件 scope 停止之后，模板 ref 才会被置 null
  onBeforeUnmount(() => {
    if (elementRef.value) unregister(elementRef.value)
  })
}

function mount(app: any) {
  const host = document.createElement('div')
  host.id = 'reg-host-' + Math.random().toString(36).slice(2)
  document.body.appendChild(host)
  createApp(app).mount('#' + host.id)
  return host
}

describe('composite 注册（显式 ref + 用户态 watch）', () => {
  it('挂载注册 / 换标签重注册 / 卸载注销', async () => {
    const list: any[] = []
    const register = (el: any) => list.push(el)
    const unregister = (el: any) => {
      const i = list.indexOf(el)
      if (i >= 0) list.splice(i, 1)
    }
    const state = reactive({ swap: false, show: true })

    function Item(props: any) {
      const elementRef = ref<HTMLElement | null>(null)
      useCompositeItem(elementRef, register, unregister)
      return (
        <>
          {props.swap ? (
            <span ref={elementRef} class="b">
              B
            </span>
          ) : (
            <div ref={elementRef} class="a">
              A
            </div>
          )}
        </>
      )
    }

    function App() {
      // show=false → Item 从树中移除 → 真实卸载（composite 项被移除的场景）
      return (
        <>{state.show ? <Item swap={state.swap} /> : <div class="empty" />}</>
      )
    }
    mount(App)
    await new Promise((r) => setTimeout(r, 0))
    // 挂载 → null→元素 → 注册
    expect(list).toHaveLength(1)
    expect(list[0].tagName).toBe('DIV')

    // 换标签：div → span → 旧元素注销、新元素注册
    state.swap = true
    await new Promise((r) => setTimeout(r, 0))
    expect(list).toHaveLength(1)
    expect(list[0].tagName).toBe('SPAN')

    // 移除组件 → onBeforeUnmount 主动注销
    state.show = false
    await new Promise((r) => setTimeout(r, 0))
    expect(list).toHaveLength(0)
  })
})
