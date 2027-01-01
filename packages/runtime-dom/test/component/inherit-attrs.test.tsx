// ============================================================
// inheritAttrs — 全局根节点属性透传
//   默认开启：class / style / data-v-* 合并到唯一根节点
//   属性仍保留在组件 props；多根节点不自动套用
// ============================================================

import { afterEach, describe, expect, it } from 'vitest'
import { nextTick, reactive } from '@actview/reactivity'
import { createApp } from '@actview/runtime-dom'

let seq = 0
const hosts: HTMLElement[] = []

function makeHost() {
  const host = document.createElement('div')
  host.id = 'inherit-attrs-' + seq++
  document.body.appendChild(host)
  hosts.push(host)
  return host
}

afterEach(() => {
  for (const host of hosts.splice(0)) host.remove()
})

describe('inheritAttrs：默认开启', () => {
  it('class/style/data-v-* 合并到唯一根节点，且 props 保留原值', () => {
    let captured: any
    function Child(props: any) {
      captured = { ...props }
      return (
        <div
          class="root"
          style={{ color: 'red', fontSize: 12 }}
          data-v-child=""
        >
          child
        </div>
      )
    }
    function App() {
      return (
        <Child
          class="parent extra"
          style={{ color: 'blue', marginTop: 4 }}
          data-v-parent=""
          scopedId="data-v-ignored"
          title="not-inherited"
        >
          content
        </Child>
      )
    }

    const host = makeHost()
    createApp(App).mount(host)
    const root = host.querySelector('.root') as HTMLElement

    // 合并：根节点自带 class/style 保留，外部传入值追加/覆盖冲突项。
    expect(root.className).toBe('root parent extra')
    expect(root.style.color).toBe('blue')
    expect(root.style.fontSize).toBe('12px')
    expect(root.style.marginTop).toBe('4px')
    expect(root.hasAttribute('data-v-child')).toBe(true)
    expect(root.hasAttribute('data-v-parent')).toBe(true)
    expect(root.getAttribute('title')).toBeNull()
    expect(root.hasAttribute('scopedid')).toBe(false)

    // 组件 props 不做删减，setup 仍能读到所有入参。
    expect(captured.class).toBe('parent extra')
    expect(captured.style).toEqual({ color: 'blue', marginTop: 4 })
    expect(captured['data-v-parent']).toBe('')
    expect(captured.scopedId).toBe('data-v-ignored')
    expect(captured.title).toBe('not-inherited')
  })

  it('class 与 className 按同一个语义属性合并', () => {
    function Child(props: any) {
      return <div className="root">{props.children}</div>
    }
    function App() {
      return <Child className="parent" class="extra">x</Child>
    }

    const host = makeHost()
    createApp(App).mount(host)
    expect((host.querySelector('.root') as HTMLElement).className).toBe(
      'root parent extra',
    )
  })

  it('style 对象与字符串混合时合并，外部同名属性覆盖根节点', () => {
    function Child(props: any) {
      return <div style={{ color: 'red', fontSize: 12 }}>child</div>
    }
    function App() {
      return <Child style="color: blue" />
    }

    const host = makeHost()
    createApp(App).mount(host)
    const root = host.firstElementChild as HTMLElement
    expect(root.style.color).toBe('blue')
    expect(root.style.fontSize).toBe('12px')
  })

  it('根节点是组件时沿组件链继续向下透传', () => {
    let leafProps: any
    function Leaf(props: any) {
      leafProps = { ...props }
      return <div class="leaf">leaf</div>
    }
    function Middle(props: any) {
      return <Leaf data-v-middle="" />
    }
    function App() {
      return (
        <Middle
          class="from-app"
          style={{ marginTop: 6 }}
          data-v-app=""
        />
      )
    }

    const host = makeHost()
    createApp(App).mount(host)
    const root = host.querySelector('.leaf') as HTMLElement
    expect(root.className).toBe('leaf from-app')
    expect(root.style.marginTop).toBe('6px')
    expect(root.hasAttribute('data-v-app')).toBe(true)
    expect(root.hasAttribute('data-v-middle')).toBe(true)
    expect(leafProps.class).toBe('from-app')
    expect(leafProps['data-v-app']).toBe('')
    expect(leafProps['data-v-middle']).toBe('')
  })

  it('唯一根 Fragment 可透传，多根 Fragment 不自动套用', () => {
    function Single(props: any) {
      return (
        <>
          <span class="single">single</span>
        </>
      )
    }
    function Multi(props: any) {
      return (
        <>
          <span class="multi-1">1</span>
          <span class="multi-2">2</span>
        </>
      )
    }
    function App() {
      return (
        <>
          <Single class="from-single" />
          <Multi class="from-multi" data-v-multi="" />
        </>
      )
    }

    const host = makeHost()
    createApp(App).mount(host)
    expect(
      (host.querySelector('.single') as HTMLElement).classList.contains(
        'from-single',
      ),
    ).toBe(true)
    for (const selector of ['.multi-1', '.multi-2']) {
      const el = host.querySelector(selector) as HTMLElement
      expect(el.classList.contains('from-multi')).toBe(false)
      expect(el.hasAttribute('data-v-multi')).toBe(false)
    }
  })

  it('父级传入属性变化后，根节点自动同步', async () => {
    const state = reactive({ cls: 'a', scoped: true })
    function Child(props: any) {
      return (
        <div class="root" data-v-child="">
          {props.cls}
        </div>
      )
    }
    function App() {
      return (
        <Child
          class={state.cls}
          {...(state.scoped ? { 'data-v-a': '' } : {})}
        />
      )
    }

    const host = makeHost()
    createApp(App).mount(host)
    let root = host.querySelector('.root') as HTMLElement
    expect(root.className).toBe('root a')
    expect(root.hasAttribute('data-v-a')).toBe(true)

    state.cls = 'b'
    await nextTick()
    root = host.querySelector('.root') as HTMLElement
    expect(root.className).toBe('root b')
    expect(root.hasAttribute('data-v-a')).toBe(true)

    state.scoped = false
    await nextTick()
    root = host.querySelector('.root') as HTMLElement
    expect(root.hasAttribute('data-v-a')).toBe(false)
    expect(root.hasAttribute('data-v-child')).toBe(true)
  })
})

describe('inheritAttrs：app.setConfig 全局配置', () => {
  it('setConfig 修改白名单；链式返回 app；props 仍保留', () => {
    let captured: any
    function Child(props: any) {
      captured = { ...props }
      return (
        <div class="root" style={{ color: 'red' }} data-v-child="">
          child
        </div>
      )
    }
    function App() {
      return (
        <Child
          class="parent"
          style={{ color: 'blue' }}
          data-v-parent=""
          title="from-config"
        />
      )
    }

    const app = createApp(App)
    expect(app.setConfig({ inheritAttrs: ['data-v-*', 'title'] })).toBe(app)

    const host = makeHost()
    app.mount(host)
    const root = host.querySelector('.root') as HTMLElement

    expect(root.className).toBe('root')
    expect(root.style.color).toBe('red')
    expect(root.getAttribute('title')).toBe('from-config')
    expect(root.hasAttribute('data-v-parent')).toBe(true)
    expect(captured.class).toBe('parent')
    expect(captured.style).toEqual({ color: 'blue' })
    expect(captured.title).toBe('from-config')
  })

  it('inheritAttrs: false 关闭默认透传', () => {
    function Child(props: any) {
      return <div class="root">child</div>
    }
    function App() {
      return <Child class="parent" data-v-parent="" />
    }

    const app = createApp(App)
    app.setConfig({ inheritAttrs: false })
    const host = makeHost()
    app.mount(host)
    const root = host.querySelector('.root') as HTMLElement
    expect(root.className).toBe('root')
    expect(root.hasAttribute('data-v-parent')).toBe(false)
  })

  it('setConfig 只覆盖指定配置项，并复制白名单数组', () => {
    function App() {
      return <div />
    }
    const app = createApp(App)
    const handler = () => {}
    const allowList = ['class']

    app.setConfig({ errorHandler: handler })
    app.setConfig({ inheritAttrs: allowList })
    allowList.push('style')

    expect(app.config.errorHandler).toBe(handler)
    expect(app.config.inheritAttrs).toEqual(['class'])
    expect(app.config.inheritAttrs).not.toBe(allowList)
  })
})
