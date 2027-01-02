// ============================================================
// defineComponentPlugin 严格转换测试
// 白名单：function / export function / const = function /
//         export default function（具名），且单末尾 return 直接返回 JSX
// ============================================================

import { describe, it, expect } from 'vitest'
import { transformSync } from '@babel/core'
import {
  createActviewJsxPlugin,
  defineComponentPlugin,
} from '../src/babel/index'

function transform(code: string): string {
  const result = transformSync(code, {
    plugins: [[defineComponentPlugin], [createActviewJsxPlugin()]] as any,
    parserOpts: { plugins: ['jsx', 'typescript'] },
    configFile: false,
    babelrc: false,
  })
  return result?.code ?? ''
}

function expectShapeError(code: string) {
  expect(() => transform(code)).toThrow(
    /必须只包含一个末尾 return[\s\S]*return 的参数/,
  )
}

describe('defineComponentPlugin：严格白名单', () => {
  it('function App() { return <JSX/> }', () => {
    const out = transform(`function A() { return <div>hi</div> }`)
    expect(out).toContain('const A = defineComponent(function () {')
    expect(out).toContain('"A"')
    expect(out).toContain('return () => _jsx("div"')
    expect(out).toMatch(/import \{ defineComponent \} from "actview"/)
  })

  it('export function App() { return <JSX/> }', () => {
    const out = transform(`export function A() { return <div/> }`)
    expect(out).toContain('export const A = defineComponent(function () {')
    expect(out).toContain('"A"')
    expect(out).toContain('return () => _jsx("div"')
  })

  it('export default function App() { return <JSX/> }', () => {
    const out = transform(`export default function App() { return <div/> }`)
    expect(out).toContain('export default defineComponent(function App() {')
    expect(out).toContain('"App"')
    expect(out).toContain('return () => _jsx("div"')
  })

  it('const App = function () { return <JSX/> }', () => {
    const out = transform(`const C = function () { return <p>c</p> }`)
    expect(out).toContain('const C = defineComponent(function () {')
    expect(out).toContain('"C"')
    expect(out).toContain('return () => _jsx("p"')
  })

  it('const App = function App() { return <JSX/> }（具名函数表达式）', () => {
    const out = transform(`const Named = function Named() { return <p>n</p> }`)
    expect(out).toContain('const Named = defineComponent(function Named() {')
    expect(out).toContain('"Named"')
  })

  it('泛型函数声明保留 typeParameters', () => {
    const out =
      transform(`function Toggle<Value extends string>(props: { value?: Value }) {
  return <button>{props.value}</button>
}`)
    expect(out).toContain('function <Value extends string>(props: {')
    expect(out).toContain('const Toggle = defineComponent(')
  })

  it('export default 泛型函数声明保留类型参数与函数名', () => {
    const out =
      transform(`export default function Toggle<Value extends string>(props: { value?: Value }) {
  return <button>{props.value}</button>
}`)
    expect(out).toContain('function Toggle<Value extends string>(props: {')
    expect(out).toContain('export default defineComponent(')
    expect(out).toContain('"Toggle"')
  })

  it('嵌套的具名函数声明也会转换', () => {
    const out = transform(
      `function App() { function Child() { return <span/> } return <Child/> }`,
    )
    expect(out).toContain('const App = defineComponent')
    expect(out).toContain('const Child = defineComponent')
    expect(out).toContain('return () => _jsx(Child')
  })

  it('return 前有 setup 语句、嵌套回调有 return 时仍允许', () => {
    const out = transform(`function App() {
  const n = 1
  function helper() { if (n) return 1; return 2 }
  return <div>{n}{helper()}</div>
}`)
    expect(out).toContain('const App = defineComponent')
    expect(out).toContain('function helper()')
  })

  it('直接返回 Fragment，JSX 内部可以有条件表达式', () => {
    const out = transform(
      `function App(props: { ok: boolean }) { return <>{props.ok ? <A/> : <B/>}</> }`,
    )
    expect(out).toContain('const App = defineComponent')
    expect(out).toContain('return () => _jsx(_Fragment')
    expect(out).toContain('props.ok ? _jsx(A')
  })

  it('括号包裹 JSX 仍识别为直接 JSX', () => {
    const out = transform(`function App() { return (<div/>) }`)
    expect(out).toContain('const App = defineComponent')
  })
})

describe('defineComponentPlugin：return 形态严格报错', () => {
  it('setup 风格 return 渲染函数报错', () => {
    expect(() => transform(`function App() { return () => <div/> }`)).toThrow(
      /组件 App 必须只包含一个末尾 return/,
    )
  })

  it('函数表达式 return 渲染函数报错', () => {
    expect(() =>
      transform(
        `const App = function () { return function () { return <div/> } }`,
      ),
    ).toThrow(/组件 App 必须只包含一个末尾 return/)
  })

  it('结尾三元报错', () => {
    expectShapeError(`function App(p: any) { return p.ok ? <A/> : <B/> }`)
  })

  it('结尾逻辑表达式报错', () => {
    expectShapeError(`function App(p: any) { return p.ok && <A/> }`)
  })

  it('return null 报错', () => {
    expectShapeError(`function App() { return null }`)
  })

  it('return 变量报错', () => {
    expectShapeError(`function App() { const view = <div/>; return view }`)
  })

  it('return 调用表达式报错（含 jsx / _jsx）', () => {
    expectShapeError(`function App() { return jsx('div', null) }`)
    expectShapeError(`function App() { return _jsx('div', null) }`)
  })

  it('return 类型断言包装报错', () => {
    expectShapeError(`function App() { return <div/> as JSX.Element }`)
  })

  it('早退 return 报错', () => {
    expect(() =>
      transform(`function App(p: any) { if (p.ok) return <A/>; return <B/> }`),
    ).toThrow(/只允许一个末尾 return/)
  })

  it('没有末尾 return 报错', () => {
    expect(() => transform(`function App() { console.log(1) }`)).toThrow(
      /必须只包含一个末尾 return/,
    )
  })

  it('const 函数表达式非法 return 也报错', () => {
    expectShapeError(`const App = function () { return null }`)
  })

  it('export default 具名函数非法 return 也报错', () => {
    expectShapeError(`export default function App() { return null }`)
  })

  it('export function 非法 return 也报错', () => {
    expectShapeError(`export function App() { return null }`)
  })

  it('PascalCase 函数即使返回非 JSX 也按候选组件报错', () => {
    expect(() => transform(`function Helper() { return 1 }`)).toThrow(
      /必须只包含一个末尾 return/,
    )
  })
})

describe('defineComponentPlugin：不在白名单的形态不包装', () => {
  it('箭头函数（expression body / block body）不包装且不报错', () => {
    const out = transform(`
      const A = () => <div/>
      const B = () => { return <span/> }
      const C = () => { return () => <b/> }
    `)
    expect(out).not.toContain('defineComponent')
    expect(out).toContain('const A = () => _jsx')
  })

  it('匿名默认导出函数不包装也不报错', () => {
    const out = transform(`export default function () { return <div/> }`)
    expect(out).not.toContain('defineComponent')
  })

  it('默认导出箭头函数不包装也不报错', () => {
    const out = transform(`export default () => <div/>`)
    expect(out).not.toContain('defineComponent')
  })

  it('let / var 函数表达式不包装', () => {
    const out = transform(`
      let A = function () { return <div/> }
      var B = function () { return <span/> }
    `)
    expect(out).not.toContain('defineComponent')
  })

  it('export const 函数表达式不在白名单，不包装', () => {
    const out = transform(`export const App = function () { return <div/> }`)
    expect(out).not.toContain('defineComponent')
  })

  it('async / generator 函数不包装也不报错', () => {
    const out = transform(`
      async function App() { return <div/> }
      function* Gen() { return <span/> }
    `)
    expect(out).not.toContain('defineComponent')
  })

  it('小写函数不受严格候选校验影响', () => {
    const out = transform(
      `function helper() { return 1 }\nfunction data() { return <div/> }`,
    )
    expect(out).not.toContain('defineComponent')
    expect(out).toContain('function helper()')
  })

  it('对象方法、HOC 参数中的函数不包装', () => {
    const out = transform(`
      const obj = { App() { return <div/> } }
      const Wrapped = memo(function App() { return <div/> })
    `)
    expect(out).not.toContain('defineComponent')
  })

  it('手动 defineComponent 调用不重复包装', () => {
    const out = transform(
      `const G = defineComponent(function () { return () => <div/> })`,
    )
    const defs = out.match(/defineComponent/g) ?? []
    expect(defs.length).toBe(1)
  })
})
