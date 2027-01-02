// ============================================================
// props 解构响应式转换 — 运行时验收
//   顶层 const 解构：默认值/别名/rest/children/事件回调/动态组件
// ============================================================

import { describe, expect, it } from 'vitest'
import { reactive, ref } from '@actview/reactivity'
import { createApp, defineComponent } from '@actview/runtime-dom'
import { renderToStringAsync } from '@actview/server-renderer'

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

let mountSeq = 0
function mount(component: any): HTMLElement {
  const host = document.createElement('div')
  host.id = `props-destructure-host-${mountSeq++}`
  document.body.appendChild(host)
  createApp(component).mount(`#${host.id}`)
  return host
}

describe('props 解构的响应式转换', () => {
  it('跟随 props 更新默认值、别名、children、scopedId 与 rest', async () => {
    const state = reactive({
      variant: undefined as string | null | undefined,
      size: 'md',
      label: 'Click',
      disabled: false,
      className: 'base',
      dataState: 'idle',
    })

    function Button(props: any) {
      const {
        variant = 'default',
        size = 'default',
        class: className,
        children,
        scopedId,
        ...rest
      } = props

      return (
        <button
          {...rest}
          {...(scopedId ? { [scopedId]: '' } : {})}
          data-variant={String(variant)}
          data-size={size}
          class={[`btn-${variant}`, className].filter(Boolean).join(' ')}
        >
          {children}
        </button>
      )
    }

    function App() {
      return (
        <Button
          scopedId="data-v-test"
          variant={state.variant}
          size={state.size}
          class={state.className}
          disabled={state.disabled}
          data-state={state.dataState}
        >
          {state.label}
        </Button>
      )
    }

    const host = mount(App)
    const button = () => host.querySelector('button')!

    expect(button().getAttribute('data-variant')).toBe('default')
    expect(button().getAttribute('data-size')).toBe('md')
    expect(button().getAttribute('class')).toBe('btn-default base')
    expect(button().hasAttribute('data-v-test')).toBe(true)
    expect(button().hasAttribute('scopedId')).toBe(false)
    expect(button().hasAttribute('disabled')).toBe(false)
    expect(button().getAttribute('data-state')).toBe('idle')
    expect(button().textContent).toBe('Click')

    state.variant = 'primary'
    state.size = 'lg'
    state.className = 'accent'
    state.label = 'Save'
    state.disabled = true
    state.dataState = 'busy'
    await flush()

    expect(button().getAttribute('data-variant')).toBe('primary')
    expect(button().getAttribute('data-size')).toBe('lg')
    expect(button().getAttribute('class')).toBe('btn-primary accent')
    expect(button().hasAttribute('disabled')).toBe(true)
    expect(button().getAttribute('data-state')).toBe('busy')
    expect(button().textContent).toBe('Save')

    state.variant = null
    await flush()
    expect(button().getAttribute('data-variant')).toBe('null')

    state.variant = undefined
    await flush()
    expect(button().getAttribute('data-variant')).toBe('default')
  })

  it('事件回调读取最新 props，同时保留 setup 状态与派生快照', async () => {
    const calls = { first: 0, second: 0 }
    const state = reactive({ label: 'A', mode: 'first' })

    function first() {
      calls.first += 1
    }

    function second() {
      calls.second += 1
    }

    function CounterButton(props: any) {
      const { label, onClick } = props
      const clicks = ref(0)
      const initialLabel = props.label

      return (
        <button
          onClick={() => {
            clicks.value += 1
            onClick()
          }}
        >
          {label}:{clicks.value}:{initialLabel}
        </button>
      )
    }

    function App() {
      return (
        <CounterButton
          label={state.label}
          onClick={state.mode === 'first' ? first : second}
        />
      )
    }

    const host = mount(App)
    const button = () => host.querySelector('button')!

    expect(button().textContent).toBe('A:0:A')

    button().click()
    await flush()
    expect(calls).toEqual({ first: 1, second: 0 })
    expect(button().textContent).toBe('A:1:A')

    state.label = 'B'
    state.mode = 'second'
    await flush()
    expect(button().textContent).toBe('B:1:A')

    button().click()
    await flush()
    expect(calls).toEqual({ first: 1, second: 1 })
    expect(button().textContent).toBe('B:2:A')
  })

  it('支持作为 JSX 标签的 props 组件与对象简写', async () => {
    function ComponentA() {
      return <i class="component-a">A</i>
    }

    function ComponentB() {
      return <b class="component-b">B</b>
    }

    function Slot(props: any) {
      const { as: Comp, children } = props
      const meta = () => ({ Comp })

      return (
        <div data-meta={meta().Comp === Comp ? 'same' : 'stale'}>
          <Comp />
          {children}
        </div>
      )
    }

    const current = ref<any>(ComponentA)
    const state = reactive({ label: 'one' })

    function App() {
      return (
        <Slot as={current.value}>
          <span class="slot-content">{state.label}</span>
        </Slot>
      )
    }

    const host = mount(App)

    expect(host.querySelector('.component-a')).not.toBeNull()
    expect(host.querySelector('[data-meta]')?.getAttribute('data-meta')).toBe(
      'same',
    )
    expect(host.querySelector('.slot-content')?.textContent).toBe('one')

    current.value = ComponentB
    state.label = 'two'
    await flush()

    expect(host.querySelector('.component-a')).toBeNull()
    expect(host.querySelector('.component-b')).not.toBeNull()
    expect(host.querySelector('[data-meta]')?.getAttribute('data-meta')).toBe(
      'same',
    )
    expect(host.querySelector('.slot-content')?.textContent).toBe('two')
  })

  it('rest 随 props 的新增和移除同步变化', async () => {
    function Child(props: any) {
      const { variant, ...rest } = props

      return (
        <button {...rest} data-variant={variant}>
          {rest['data-extra'] ?? 'none'}
        </button>
      )
    }

    const state = reactive({ show: false, extra: 'x' })

    function App() {
      return (
        <Child
          variant="v"
          {...(state.show ? { 'data-extra': state.extra } : {})}
        />
      )
    }

    const host = mount(App)
    const button = () => host.querySelector('button')!

    expect(button().hasAttribute('data-extra')).toBe(false)
    expect(button().textContent).toBe('none')

    state.show = true
    state.extra = 'hello'
    await flush()

    expect(button().getAttribute('data-extra')).toBe('hello')
    expect(button().textContent).toBe('hello')

    state.show = false
    await flush()

    expect(button().hasAttribute('data-extra')).toBe(false)
    expect(button().textContent).toBe('none')
  })

  it('属性名恰好为 rest 时也能正常解构', () => {
    function Edge(props: any) {
      const { rest, ...others } = props
      return <div data-rest={rest} {...others} />
    }

    function App() {
      return <Edge rest="named" data-other="x" />
    }

    const host = mount(App)
    const element = host.querySelector('div')!

    expect(element.getAttribute('data-rest')).toBe('named')
    expect(element.getAttribute('data-other')).toBe('x')
  })

  it('手动 defineComponent 的函数与 options setup 同样支持响应式解构', async () => {
    const state = reactive({ label: 'A' })

    const ManualFunction = defineComponent(function ManualFunction(props: any) {
      const { label = 'default' } = props
      return () => <button class="manual-function">{label}</button>
    })

    const ManualOptions = defineComponent({
      setup(props: any) {
        const { label = 'default' } = props
        return () => <button class="manual-options">{label}</button>
      },
    })

    function App() {
      return (
        <div>
          <ManualFunction label={state.label} />
          <ManualOptions label={state.label} />
        </div>
      )
    }

    const host = mount(App)
    const manualFunction = () => host.querySelector('.manual-function')!
    const manualOptions = () => host.querySelector('.manual-options')!

    expect(manualFunction().textContent).toBe('A')
    expect(manualOptions().textContent).toBe('A')

    state.label = 'B'
    await flush()

    expect(manualFunction().textContent).toBe('B')
    expect(manualOptions().textContent).toBe('B')
  })

  it('服务端渲染同样使用响应式解构结果', async () => {
    function Greeting(props: any) {
      const { name = 'world', greeting = 'Hello' } = props
      return (
        <p>
          {greeting}, {name}!
        </p>
      )
    }

    function App() {
      return <Greeting name="ActView" />
    }

    const html = await renderToStringAsync(<App />)
    expect(html).toContain('Hello')
    expect(html).toContain('ActView')
  })
})
