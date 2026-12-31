// ============================================================
// JSX 编译集成测试：ActView 组件/插槽转换 + 官方 Babel JSX transform
// ============================================================

import { describe, it, expect } from 'vitest'
import {
  createActviewJsxPlugin,
  createBabelTransform,
  defineComponentPlugin,
} from '../src/babel/index'

const prodTransform = createBabelTransform([
  defineComponentPlugin,
  createActviewJsxPlugin(),
])
const devTransform = createBabelTransform([
  defineComponentPlugin,
  createActviewJsxPlugin({ development: true }),
])

function compile(
  code: string,
  transform: typeof prodTransform = prodTransform,
  filename = 'src/App.tsx',
): string {
  const out = transform(code, filename)
  if (!out) throw new Error('expected transform result')
  return out.code
}

describe('JSX 编译集成（官方 Babel JSX transform）', () => {
  it('生产模式：单子节点使用 jsx，多子节点使用 jsxs，Fragment 正常', () => {
    const single = compile(`const el = <div id="x">hi</div>`)
    expect(single).toContain('@actview/jsx/jsx-runtime')
    expect(single).toMatch(/_jsx\("div"/)

    const multi = compile(`const el = <div><span>a</span><span>b</span></div>`)
    expect(multi).toMatch(/_jsxs\("div"/)
    expect(multi).toMatch(/_jsx\("span"/)

    const frag = compile(`const el = <><span>a</span><span>b</span></>`)
    expect(frag).toMatch(/Fragment as _Fragment/)
    expect(frag).toMatch(/_jsxs\(_Fragment/)
  })

  it('开发模式：使用 jsx-dev-runtime 与 jsxDEV', () => {
    const out = compile(`const el = <div>hi</div>`, devTransform)
    expect(out).toContain('@actview/jsx/jsx-dev-runtime')
    expect(out).toMatch(/_jsxDEV\("div"/)
  })

  it('spread / key / 成员表达式组件', () => {
    const out = compile(`const el = <UI.Button {...props} key={id} disabled />`)
    expect(out).toContain('UI.Button')
    expect(out).toMatch(/\.\.\.props/)
    expect(out).toContain('disabled: true')
    // spread 后出现 key 时，Babel automatic runtime 走 createElement 兼容路径
    expect(out).toMatch(/key:\s*id/)
    expect(out).toContain('@actview/jsx')

    const keyed = compile(`const el = <UI.Button key={id} disabled />`)
    expect(keyed).toMatch(/_jsx\(UI\.Button/)
    expect(keyed).toMatch(/\bid\b/)
  })

  it('已有 jsx-runtime import 或 _jsx 局部变量时仍可转换', () => {
    const existing = compile(
      `import { jsx as myJsx } from '@actview/jsx/jsx-runtime'\nconst el = <div/>`,
    )
    expect(existing).toContain('@actview/jsx/jsx-runtime')
    expect(existing).toMatch(/(?:_jsx|myJsx)\("div"/)

    const shadow = compile(`const _jsx = 1\nconst el = <div/>`)
    expect(shadow).toMatch(/_jsx[\w$]*\("div"/)
  })

})
