// ============================================================
// props 解构的编译期响应式转换测试
//   仅自动编译的组件函数、setup 顶层 const 对象解构
// ============================================================

import { describe, expect, it } from 'vitest'
import { transformSync } from '@babel/core'
import {
  createActviewJsxPlugin,
  defineComponentPlugin,
} from '../src/babel/index'

function transform(code: string): string {
  const result = transformSync(code, {
    filename: 'Button.tsx',
    plugins: [
      [defineComponentPlugin],
      [createActviewJsxPlugin()],
    ] as any,
    parserOpts: { plugins: ['jsx', 'typescript'] },
    configFile: false,
    babelrc: false,
  })

  return result?.code ?? ''
}

describe('props 解构转换', () => {
  it('把顶层解构改成 useProp/useProps 并改写绑定引用', () => {
    const out = transform(`
      export function Button(props: any) {
        const { variant = 'default', class: className, children, ...rest } = props
        return (
          <button {...rest} data-variant={variant} class={className}>
            {children}
          </button>
        )
      }
    `)

    expect(out).not.toMatch(/const \{[\s\S]*?\} = props/)
    expect(out).toMatch(/useProp\(props, "variant"/)
    expect(out).toMatch(/useProp\(props, "class"\)/)
    expect(out).toMatch(/useProp\(props, "children"\)/)
    expect(out).toMatch(/useProps\(props, \{/)
    expect(out).toContain('.rest')
    expect(out).toContain('.value')
    expect(out).not.toContain('??')
  })

  it('默认值采用 undefined-only 的惰性 normalizer', () => {
    const out = transform(`
      function A(props: any) {
        const { label = makeLabel() } = props
        return <span>{label}</span>
      }
    `)

    expect(out).toMatch(/= makeLabel\(\)\) =>/)
    expect(out).not.toContain('??')
  })

  it('改写对象简写与 JSX 组件标签引用', () => {
    const out = transform(`
      function Wrapper(props: any) {
        const { as: Comp } = props
        const meta = () => ({ Comp })
        return <Comp.Root data-meta={meta().Comp} />
      }
    `)

    expect(out).toMatch(/Comp:\s*[\w$]+\.value/)
    expect(out).toMatch(/\.value\.Root/)
  })

  it('保留类型位置中对原解构绑定的引用', () => {
    const out = transform(`
      function A(props: any) {
        const { a } = props
        type T = typeof a
        const x: typeof a = a
        return <div>{x}</div>
      }
    `)

    expect(out).toContain('type T = typeof a')
    expect(out).toMatch(/const x: typeof a = [\w$]+\.value/)
    expect(out).not.toMatch(/typeof [\w$]+\.value/)
  })

  it('不改写嵌套渲染函数中对 props 的解构', () => {
    const out = transform(`
      function App(props: any) {
        const render = () => {
          const { label } = props
          return <span>{label}</span>
        }
        return <div>{render()}</div>
      }
    `)

    expect(out).not.toContain('useProp')
    expect(out).toMatch(/const \{[\s\S]*?label[\s\S]*?\} = props/)
  })

  it('跳过 let/var 解构和参数解构', () => {
    const letOut = transform(`
      function A(props: any) {
        let { a } = props
        return <div>{a}</div>
      }
    `)
    expect(letOut).not.toContain('useProp')
    expect(letOut).toContain('let {')

    const paramOut = transform(`
      function A({ a }: any) {
        return <div>{a}</div>
      }
    `)
    expect(paramOut).not.toContain('useProp')
    expect(paramOut).toMatch(/\{\s*a\s*\}/)
  })

  it('支持手动 defineComponent 的函数与 options setup', () => {
    const out = transform(`
      import { defineComponent } from 'actview'
      const A = defineComponent(function A(props: any) {
        const { a } = props
        return () => <div>{a}</div>
      })
    `)

    expect(out).toContain('useProp')
    expect(out).not.toMatch(/const \{[\s\S]*?\} = props/)

    const optionsOut = transform(`
      import { defineComponent } from 'actview'
      const B = defineComponent({
        setup(props: any) {
          const { b } = props
          return () => <div>{b}</div>
        },
      })
    `)

    expect(optionsOut).toContain('useProp')
    expect(optionsOut).not.toMatch(/const \{[\s\S]*?\} = props/)
  })

  it('支持同一 const 声明中的混合 declarator', () => {
    const out = transform(`
      function A(props: any) {
        const { a } = props, b = 1
        return <div>{a}{b}</div>
      }
    `)

    expect(out).toContain('useProp')
    expect(out).toMatch(/const b = 1/)
    expect(out).toContain('.value')
  })

  it('覆盖 export default 与 const 函数表达式形态', () => {
    const defaultOut = transform(`
      export default function App(props: any) {
        const { a } = props
        return <div>{a}</div>
      }
    `)
    expect(defaultOut).toContain('useProp')
    expect(defaultOut).toContain('.value')

    const constOut = transform(`
      const A = function (props: any) {
        const { a } = props
        return <div>{a}</div>
      }
    `)
    expect(constOut).toContain('useProp')
    expect(constOut).toContain('.value')
  })

  it('复用已有的 actview 值导入并追加 helper', () => {
    const out = transform(`
      import { reactive } from 'actview'
      function A(props: any) {
        const { a } = props
        return <div>{a}</div>
      }
    `)

    expect(out).toMatch(
      /import \{ reactive, useProp as [\w$]+ \} from ['"]actview['"]/,
    )
    expect(out.match(/useProp as /g)).toHaveLength(1)
  })

  it('不支持嵌套解构与动态计算属性名', () => {
    expect(() =>
      transform(`
        function A(props: any) {
          const { a: { b } } = props
          return <div>{b}</div>
        }
      `),
    ).toThrow(/props 解构仅支持/)

    expect(() =>
      transform(`
        function A(props: any) {
          const { [key]: value } = props
          return <div>{value}</div>
        }
      `),
    ).toThrow(/props 解构仅支持/)
  })

  it('默认值不能引用自身或后面的解构绑定', () => {
    expect(() =>
      transform(`
        function A(props: any) {
          const { a = a } = props
          return <div>{a}</div>
        }
      `),
    ).toThrow(/不能引用自身或后面的绑定/)

    expect(() =>
      transform(`
        function A(props: any) {
          const { a = b, b } = props
          return <div>{a}{b}</div>
        }
      `),
    ).toThrow(/不能引用自身或后面的绑定/)
  })

  it('解构绑定不能被重新赋值', () => {
    expect(() =>
      transform(`
        function A(props: any) {
          const { a } = props
          a = 1
          return <div>{a}</div>
        }
      `),
    ).toThrow(/不能被重新赋值/)
  })

  it('允许默认值引用前面的绑定，以及嵌套函数引用后面的绑定', () => {
    const out = transform(`
      function A(props: any) {
        const { a, b = a, makeB = () => c, c } = props
        return <div>{a}{b}{makeB()}{c}</div>
      }
    `)

    expect(out).toContain('useProp')
    expect(out).toMatch(/= [\w$]+\.value\) =>/)
    expect(out).toMatch(/= \(\) => [\w$]+\.value\) =>/)
  })
})
