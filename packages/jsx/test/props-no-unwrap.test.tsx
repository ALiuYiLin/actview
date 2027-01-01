// ============================================================
// JSX props 不再自动解包 ref（对齐 Vue render 函数语义）
// ============================================================

import { describe, it, expect } from 'vitest'
import { jsx, jsxs, createElement } from '@actview/jsx'
import { ref } from '@actview/reactivity'

describe('JSX props 原样传递 ref', () => {
  it('jsx 原样传递 ref props', () => {
    const n = ref(1)
    const vnode: any = jsx('div', { n } as any)
    expect(vnode.props.n).toBe(n)
    expect(vnode.props.n.value).toBe(1)
  })

  it('createElement 原样传递 ref props', () => {
    const n = ref(1)
    const vnode: any = createElement('div', { n } as any)
    expect(vnode.props.n).toBe(n)
  })

  it('jsxs children 中的 ref 不解包', () => {
    const text = ref('hi')
    const vnode: any = jsxs('div', { children: [text] } as any)
    expect(vnode.props.children[0]).toBe(text)
  })

  it('ref 从 props 分离到 VNode 顶层（Vue 语义）', () => {
    const r: any = { value: null }
    const a: any = jsx('div', { ref: r, id: 'a' } as any)
    expect(a.ref).toBe(r)
    expect('ref' in a.props).toBe(false)
    expect(a.props.id).toBe('a')

    const b: any = createElement('div', { ref: r, id: 'b' })
    expect(b.ref).toBe(r)
    expect('ref' in b.props).toBe(false)
    expect(b.props.id).toBe('b')
  })
})
