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
})
