// ============================================================
// SSR 相邻文本节点边界与 hydration
//   运行：pnpm exec vitest run test/ssr/adjacent-text.test.tsx
// ============================================================

import { describe, expect, it, vi } from 'vitest'
import { nextTick, reactive } from '@actview/reactivity'
import { createApp } from '@actview/runtime-dom'
import { renderToString, renderToStringAsync } from '@actview/server-renderer'
import { Teleport } from '@actview/components'

function makeHost() {
  const host = document.createElement('div')
  host.id = 'adjacent-text-' + Math.random().toString(36).slice(2)
  document.body.appendChild(host)
  return host
}

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

describe('SSR 相邻文本节点边界', () => {
  it('为直接相邻文本、数组与 Fragment 插入分隔注释', () => {
    const text = '最后更新于'

    function App() {
      return (
        <div class="root">
          <bdi>{text}: </bdi>
          <div class="joined">
            {'a'}
            {'b'}
            {'c'}
          </div>
          <div class="array">{['d', 'e', 'f']}</div>
          <div class="fragment">
            <>
              {'g'}
              {'h'}
            </>
          </div>
          <div class="element">
            {'only'}
            <time>t</time>
          </div>
        </div>
      )
    }

    const html = renderToString(<App />)

    expect(html).toContain('<bdi>最后更新于<!-- -->: </bdi>')
    expect(html).toContain('<div class="joined">a<!-- -->b<!-- -->c</div>')
    expect(html).toContain('<div class="array">d<!-- -->e<!-- -->f</div>')
    expect(html).toContain('<div class="fragment">g<!-- -->h</div>')
    expect(html).toContain('<div class="element">only<time>t</time></div>')
  })

  it('跨组件输出与空文本节点正确判定边界', () => {
    function Pair() {
      return (
        <>
          {'p'}
          {'q'}
        </>
      )
    }

    function App() {
      return (
        <div>
          <Pair />
          {'r'}
          <span class="empty">
            {'x'}
            {''}
            {'y'}
          </span>
        </div>
      )
    }

    const html = renderToString(<App />)

    expect(html).toContain('p<!-- -->q<!-- -->r')
    expect(html).toContain('<span class="empty">x<!-- -->y</span>')
  })

  it('raw text / RCDATA 元素内不插入注释分隔符', () => {
    expect(
      renderToString(
        <title>
          {'a'}
          {'b'}
        </title>,
      ),
    ).toBe('<title>ab</title>')
  })

  it('内置组件透传子文本时保留边界', () => {
    function App() {
      return (
        <div>
          <Teleport to={null}>
            {'a'}
            {'b'}
          </Teleport>
        </div>
      )
    }

    expect(renderToString(<App />)).toContain('<div>a<!-- -->b</div>')
  })

  it('renderToStringAsync 使用相同的文本边界规则', async () => {
    const text = '最后更新于'

    function App() {
      return (
        <div>
          <bdi>{text}: </bdi>
          <span>
            {'a'}
            {'b'}
          </span>
        </div>
      )
    }

    const html = await renderToStringAsync(<App />)

    expect(html).toContain('<bdi>最后更新于<!-- -->: </bdi>')
    expect(html).toContain('<span>a<!-- -->b</span>')
  })
})

describe('hydration 与相邻文本节点', () => {
  it('复用文本节点与后续元素、移除分隔注释并可继续更新', async () => {
    const state = reactive({ text: '最后更新于' })

    function App() {
      return (
        <div class="root">
          <bdi>{state.text}: </bdi>
          <time>2027-01-02</time>
        </div>
      )
    }

    const host = makeHost()
    host.innerHTML = renderToString(<App />)

    const bdi = host.querySelector('bdi')!
    const time = host.querySelector('time')!
    const initialTexts = Array.from(bdi.childNodes).filter(
      (node) => node.nodeType === 3,
    ) as Text[]

    expect(bdi.childNodes.length).toBe(3)
    expect(bdi.childNodes[1].nodeType).toBe(8)
    const firstText = initialTexts[0]
    const secondText = initialTexts[1]

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      createApp(App).mount('#' + host.id, { hydrate: true })
      expect(warn).not.toHaveBeenCalled()
    } finally {
      warn.mockRestore()
    }

    expect(host.querySelector('time')).toBe(time)
    expect(bdi.childNodes.length).toBe(2)
    expect(
      Array.from(bdi.childNodes).every((node) => node.nodeType === 3),
    ).toBe(true)
    expect(bdi.childNodes[0]).toBe(firstText)
    expect(bdi.childNodes[1]).toBe(secondText)
    expect(bdi.textContent).toBe('最后更新于: ')

    state.text = '更新于'
    await flush()
    expect(bdi.textContent).toBe('更新于: ')
    expect(bdi.childNodes.length).toBe(2)
  })

  it('数组、Fragment 与组件输出的相邻文本水合无告警', () => {
    function Pair() {
      return (
        <>
          {'p'}
          {'q'}
        </>
      )
    }

    function App() {
      return (
        <div>
          <div class="array">{['a', 'b', 'c']}</div>
          <div class="fragment">
            <>
              {'d'}
              {'e'}
            </>
          </div>
          <div class="component">
            <Pair />
            {'r'}
          </div>
        </div>
      )
    }

    const host = makeHost()
    host.innerHTML = renderToString(<App />)

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      createApp(App).mount('#' + host.id, { hydrate: true })
      expect(warn).not.toHaveBeenCalled()
    } finally {
      warn.mockRestore()
    }

    expect(host.querySelector('.array')!.textContent).toBe('abc')
    expect(host.querySelector('.fragment')!.textContent).toBe('de')
    expect(host.querySelector('.component')!.textContent).toBe('pqr')

    for (const selector of ['.array', '.fragment', '.component']) {
      const el = host.querySelector(selector)!
      expect(
        Array.from(el.childNodes).some((node) => node.nodeType === 8),
      ).toBe(false)
    }
  })

  it('renderToStringAsync 输出可用于无告警水合', async () => {
    const state = reactive({ text: '最后更新于' })

    function App() {
      return (
        <div>
          <bdi>{state.text}: </bdi>
          <time>t</time>
        </div>
      )
    }

    const host = makeHost()
    host.innerHTML = await renderToStringAsync(<App />)

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      createApp(App).mount('#' + host.id, { hydrate: true })
      expect(warn).not.toHaveBeenCalled()
    } finally {
      warn.mockRestore()
    }

    const bdi = host.querySelector('bdi')!
    expect(bdi.textContent).toBe('最后更新于: ')
    expect(bdi.childNodes.length).toBe(2)
  })

  it('水合后单个文本节点更新不影响相邻文本节点', async () => {
    const state = reactive({ first: 'a', second: 'b' })

    function App() {
      return (
        <bdi>
          {state.first}
          {state.second}
        </bdi>
      )
    }

    const host = makeHost()
    host.innerHTML = renderToString(<App />)
    const bdi = host.querySelector('bdi')!
    expect(Array.from(bdi.childNodes).some((node) => node.nodeType === 8)).toBe(
      true,
    )

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      createApp(App).mount('#' + host.id, { hydrate: true })
      expect(warn).not.toHaveBeenCalled()
    } finally {
      warn.mockRestore()
    }

    const first = bdi.childNodes[0]
    const second = bdi.childNodes[1]
    state.first = 'A'
    await nextTick()

    expect(bdi.textContent).toBe('Ab')
    expect(bdi.childNodes[0]).toBe(first)
    expect(bdi.childNodes[1]).toBe(second)
  })
})
