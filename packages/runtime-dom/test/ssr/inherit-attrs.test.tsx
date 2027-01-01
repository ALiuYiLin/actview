// ============================================================
// inheritAttrs — SSR 与水合一致性
//   服务端序列化与客户端挂载必须产出同一组根节点属性
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp } from '@actview/runtime-dom'
import { renderToString, renderToStringAsync } from '@actview/server-renderer'

let seq = 0
const hosts: HTMLElement[] = []

function makeHost() {
  const host = document.createElement('div')
  host.id = 'inherit-attrs-ssr-' + seq++
  document.body.appendChild(host)
  hosts.push(host)
  return host
}

afterEach(() => {
  for (const host of hosts.splice(0)) host.remove()
})

function makeChild() {
  return function Child(props: any) {
    return (
      <div class="root" style={{ color: 'red' }} data-v-child="">
        {props.children}
      </div>
    )
  }
}

describe('inheritAttrs：SSR', () => {
  it('renderToString 合并根节点属性且保留组件 props', () => {
    let captured: any
    function Child(props: any) {
      captured = { ...props }
      return (
        <div class="root" style={{ color: 'red' }} data-v-child="">
          {props.children}
        </div>
      )
    }
    function App() {
      return (
        <Child
          class="parent"
          style={{ color: 'blue', marginTop: 4 }}
          data-v-parent=""
          title="not-inherited"
        >
          child
        </Child>
      )
    }

    const html = renderToString(<App />)
    expect(html).toContain('class="root parent"')
    expect(html).toContain('style="color:blue;marginTop:4px"')
    expect(html).toContain('data-v-child=""')
    expect(html).toContain('data-v-parent=""')
    expect(html).not.toContain('title=')
    expect(captured.class).toBe('parent')
    expect(captured.style).toEqual({ color: 'blue', marginTop: 4 })
    expect(captured.title).toBe('not-inherited')
  })

  it('renderToStringAsync 同样应用根节点透传', async () => {
    const Child = makeChild()
    function App() {
      return (
        <Child
          class="parent"
          style={{ color: 'blue', marginTop: 4 }}
          data-v-parent=""
        >
          child
        </Child>
      )
    }

    const html = await renderToStringAsync(<App />)
    expect(html).toContain('class="root parent"')
    expect(html).toContain('style="color:blue;marginTop:4px"')
    expect(html).toContain('data-v-child=""')
    expect(html).toContain('data-v-parent=""')
  })
})

describe('inheritAttrs：水合', () => {
  it('服务端与客户端根属性一致，水合复用既有 DOM 且无 class 不一致告警', () => {
    function Child(props: any) {
      return (
        <div class="root" style={{ color: 'red' }} data-v-child="">
          {props.children}
        </div>
      )
    }
    function App() {
      return (
        <Child
          class="parent"
          style={{ color: 'blue', marginTop: 4 }}
          data-v-parent=""
        >
          child
        </Child>
      )
    }

    const host = makeHost()
    host.innerHTML = renderToString(<App />)
    const serverRoot = host.querySelector('.root') as HTMLElement
    expect(serverRoot.className).toBe('root parent')
    expect(serverRoot.style.color).toBe('blue')
    expect(serverRoot.hasAttribute('data-v-parent')).toBe(true)

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      createApp(App).mount(host, { hydrate: true })
    } finally {
      const warnings = warn.mock.calls.map((args) => args.join(' ')).join('\n')
      warn.mockRestore()
      expect(warnings).not.toContain('class 不一致')
    }

    const hydratedRoot = host.querySelector('.root') as HTMLElement
    expect(hydratedRoot).toBe(serverRoot)
    expect(hydratedRoot.className).toBe('root parent')
    expect(hydratedRoot.style.color).toBe('blue')
    expect(hydratedRoot.style.marginTop).toBe('4px')
    expect(hydratedRoot.hasAttribute('data-v-parent')).toBe(true)
  })
})
