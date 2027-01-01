// ============================================================
// JSX props 类型：Ref 不再自动解包为值
//   ts-expect-error 反向断言（tsc -p tsconfig.test.json 编译期校验）
// ============================================================

import { describe, it, expect } from 'vitest'
import { ref, type Ref } from '@actview/reactivity'

describe('JSX props ref 类型（不再自动解包）', () => {
  it('值 prop 拒绝 Ref', () => {
    function Child(props: { count: number }) {
      return <span>{props.count}</span>
    }
    const count = ref(1)
    // @ts-expect-error Ref<number> 不会自动解包为 number
    const bad = <Child count={count} />
    expect(bad).toBeTruthy()
  })

  it('显式声明 Ref prop 可以接收', () => {
    function Child(props: { count: Ref<number> }) {
      return <span>{props.count.value}</span>
    }
    const count = ref(1)
    const ok = <Child count={count} />
    expect(ok).toBeTruthy()
  })

  it('children 不再接受顶层 ref', () => {
    const text = ref('hi')
    // @ts-expect-error children 不再自动解包 ref
    const bad = <div>{text}</div>
    expect(bad).toBeTruthy()
  })
})
