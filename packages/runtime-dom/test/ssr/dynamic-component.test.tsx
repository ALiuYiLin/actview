// ============================================================
// SSR 动态组件 <component is> 解析
// 运行：pnpm exec vitest run test/ssr/dynamic-component.test.tsx
// ============================================================

import { describe, expect, it } from 'vitest'
import { resolveDynamicVNode } from '@actview/runtime-core'
import { renderToString, renderToStringAsync } from '@actview/server-renderer'

function dynamicVNode(is: any, props: Record<string, any> = {}) {
  return {
    $$typeof: Symbol.for('actview.element'),
    type: 'component',
    key: null,
    ref: null,
    props: { is, ...props },
  } as any
}

describe('resolveDynamicVNode 非变异模式与函数组件', () => {
  it('默认模式原地解析并删除 is', () => {
    const vnode = dynamicVNode('a', { href: '/docs' })
    const result = resolveDynamicVNode(vnode)

    expect(result).toBe(vnode)
    expect(vnode.type).toBe('a')
    expect(vnode.props).toEqual({ href: '/docs' })
  })

  it('clone 模式不修改原节点与 props', () => {
    const target = (_props: any) => () => null
    const vnode = dynamicVNode(target, { class: 'x' })
    const result = resolveDynamicVNode(vnode, { clone: true })

    expect(result).not.toBe(vnode)
    expect(result.props).not.toBe(vnode.props)
    expect(result.type).toBe(target)
    expect(result.props).toEqual({ class: 'x' })
    expect(vnode.type).toBe('component')
    expect(vnode.props.is).toBe(target)
  })

  it('函数组件类型不会被回退为 div', () => {
    const Bare = (_props: any) => () => null
    const result = resolveDynamicVNode(dynamicVNode(Bare), { clone: true })

    expect(result.type).toBe(Bare)
  })

  it('缺失 is 时回退为 div', () => {
    const result = resolveDynamicVNode(dynamicVNode(undefined), {
      clone: true,
    })

    expect(result.type).toBe('div')
  })
})

describe('SSR <component is>', () => {
  it('renderToString 解析字符串标签且不修改原 VNode', () => {
    const vnode = (
      <component is="a" {...({ href: '/docs' } as any)} class="link">
        Docs
      </component>
    ) as any

    expect(renderToString(vnode)).toBe('<a href="/docs" class="link">Docs</a>')
    expect(vnode.type).toBe('component')
    expect(vnode.props.is).toBe('a')
  })

  it('renderToStringAsync 解析字符串标签', async () => {
    const html = await renderToStringAsync(
      <component is="a" {...({ href: '/docs' } as any)}>
        Docs
      </component>,
    )

    expect(html).toBe('<a href="/docs">Docs</a>')
  })

  it('支持 void 元素且不输出闭合标签', () => {
    const html = renderToString(
      <component is="img" {...({ src: '/x.png', alt: 'x' } as any)} />,
    )

    expect(html).toBe('<img src="/x.png" alt="x">')
  })

  it('支持组件对象，且不把 is 泄漏给目标 props', () => {
    let captured: any = null
    function Target(props: any) {
      captured = props
      return <span class="target">Target</span>
    }

    const html = renderToString(
      <component is={Target} data-x="1" />,
    )

    expect(html).toBe('<span class="target">Target</span>')
    expect(captured['data-x']).toBe('1')
    expect('is' in captured).toBe(false)
  })

  it('支持裸函数组件', () => {
    const Bare = (_props: any) => () => <span class="bare">Bare</span>

    expect(renderToString(<component is={Bare} />)).toBe(
      '<span class="bare">Bare</span>',
    )
  })

  it('is 缺失时与客户端一致回退为 div', () => {
    expect(
      renderToString(<component class="fallback">Fallback</component>),
    ).toBe('<div class="fallback">Fallback</div>')
  })
})
