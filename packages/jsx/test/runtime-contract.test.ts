// ============================================================
// JSX 自动运行时契约：jsx / jsxs / jsxDEV / Fragment
// ============================================================

import { describe, it, expect } from 'vitest'
import {
  ACTVIEW_ELEMENT_TYPE,
  ACTVIEW_FRAGMENT_TYPE,
  Fragment,
  isValidElement,
  jsx,
  jsxs,
  jsxDEV,
} from '@actview/jsx'
import {
  Fragment as DevFragment,
  jsxDEV as devJsxDEV,
} from '@actview/jsx/jsx-dev-runtime'

describe('JSX automatic runtime 契约', () => {
  it('jsx / jsxs 创建 VNode，处理 children 与 key', () => {
    const single = jsx('div', { id: 'x', children: 'hi' })
    expect(single.type).toBe('div')
    expect(single.$$typeof).toBe(ACTVIEW_ELEMENT_TYPE)
    expect(ACTVIEW_ELEMENT_TYPE).toBe(Symbol.for('actview.element'))
    expect(ACTVIEW_FRAGMENT_TYPE).toBe(Symbol.for('actview.fragment'))
    expect(single.props).toEqual({ id: 'x', children: 'hi' })
    expect(isValidElement(single)).toBe(true)

    const keyed = jsx('div', { id: 'x' }, 'k')
    expect(keyed.key).toBe('k')
    expect(keyed.props).toEqual({ id: 'x' })

    const keyInProps = jsx('div', { key: 'p', id: 'y' })
    expect(keyInProps.key).toBe('p')
    expect(keyInProps.props).toEqual({ id: 'y' })

    const multi = jsxs('ul', {
      children: [jsx('li', { children: 'a' }), jsx('li', { children: 'b' })],
    })
    expect(multi.props?.children).toHaveLength(2)
  })

  it('jsxDEV 支持扩展参数，Fragment 入口一致', () => {
    const dev = jsxDEV(
      'div',
      { children: 'dev' },
      'dk',
      false,
      { fileName: 'x.tsx', lineNumber: 1 },
      {},
    )
    expect(dev.key).toBe('dk')
    expect(isValidElement(dev)).toBe(true)

    const fromDevEntry = devJsxDEV(
      'span',
      { children: 'entry' },
      undefined,
      false,
    )
    expect(fromDevEntry.type).toBe('span')
    expect(DevFragment).toBe(Fragment)

    const frag = jsx(Fragment, { children: 'frag' })
    expect(frag.type).toBe(Fragment)
    expect(Fragment).toBe(ACTVIEW_FRAGMENT_TYPE)
  })
})
