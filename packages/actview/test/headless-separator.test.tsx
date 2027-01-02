// ============================================================
// 无头组件 Separator（Base UI React → ActView 转换）验收
//   覆盖：默认 div + ARIA 状态 / render VNode 实例换标签 /
//         render 函数完全重实现（收单 props 对象）/ props 响应式更新
// 运行：pnpm exec vitest run test/headless-separator.test.tsx
// ============================================================

import { describe, it, expect } from 'vitest'
import { createApp, defineComponent, reactive } from 'actview'

export const Separator = defineComponent(function (componentProps: any) {
  return () => {
    const {
      render,
      orientation = 'horizontal',
      ...elementProps
    } = componentProps

    const state = { orientation }

    const merged: any = {
      role: 'separator',
      'aria-orientation': orientation,
      ...elementProps,
    }

    if (render) {
      if (typeof render === 'function') {
        // render prop：单 props 对象（元素 props + state 全合并）
        return render({ ...merged, ...state })
      }
      // VNode 实例：复用 type + 合并 props（等价 cloneElement）。
      // key/ref 都在 VNode 顶层：key 透传，render 自己的 ref 也透传
      // （merged 覆盖 render.props；模板引用不再进入组件 props）
      const Tag = render.type as any
      return (
        <Tag key={render.key} ref={render.ref} {...render.props} {...merged} />
      )
    }
    return <div {...merged} />
  }
})

function mount(app: any) {
  const host = document.createElement('div')
  host.id = 'sep-host-' + Math.random().toString(36).slice(2)
  document.body.appendChild(host)
  createApp(app).mount('#' + host.id)
  return host
}

describe('Separator 转换验证', () => {
  it('默认渲染 div + ARIA 状态', () => {
    function App() {
      return <Separator orientation="vertical" class="sep-a" />
    }
    const host = mount(App)
    const el = host.querySelector('.sep-a')!
    expect(el.tagName).toBe('DIV')
    expect(el.getAttribute('role')).toBe('separator')
    expect(el.getAttribute('aria-orientation')).toBe('vertical')
  })

  it('render={<span/>}（VNode 实例）换标签', () => {
    function App() {
      return <Separator render={<span class="sep-b" />} />
    }
    const host = mount(App)
    const el = host.querySelector('.sep-b')!
    expect(el.tagName).toBe('SPAN')
    expect(el.getAttribute('role')).toBe('separator')
  })

  it('render 函数完全重实现（收到 props + state + ref）', () => {
    function App() {
      return (
        <Separator
          orientation="vertical"
          render={(props: any) => (
            <div {...props} class="my-sep">
              {props['aria-orientation'] === 'vertical' ? '竖' : '横'}
            </div>
          )}
        />
      )
    }
    const host = mount(App)
    const el = host.querySelector('.my-sep')!
    expect(el.textContent).toBe('竖')
    expect(el.getAttribute('role')).toBe('separator')
  })

  it('orientation prop 变化 → 响应式更新', async () => {
    const state = reactive({ o: 'horizontal' })
    function App() {
      return (
        <div>
          <Separator orientation={state.o} class="sep-d" />
          <button class="toggle" onClick={() => (state.o = 'vertical')} />
        </div>
      )
    }
    const host = mount(App)
    expect(host.querySelector('.sep-d')!.getAttribute('aria-orientation')).toBe(
      'horizontal',
    )
    ;(host.querySelector('.toggle') as HTMLElement).click()
    await new Promise((r) => setTimeout(r, 0))
    expect(host.querySelector('.sep-d')!.getAttribute('aria-orientation')).toBe(
      'vertical',
    )
  })
})
