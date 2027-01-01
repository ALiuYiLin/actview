// ============================================================
// 单一组件视图回归
//   - 用户源码组件：普通函数（ComponentFunction）
//   - 编译产物：defineComponent 返回的唯一 Component 视图
//   - 不再提供 ComponentObject / ComponentType 双视图
// ============================================================

import { describe, it, expect } from 'vitest'
import type { Component, ComponentFunction, VNodeTypes } from '@actview/jsx'
// @ts-expect-error 旧的 ComponentType 双视图已移除
import type { ComponentType } from '@actview/jsx'
// @ts-expect-error 旧的 ComponentObject 双视图已移除
import type { ComponentObject } from '@actview/runtime-core'
import { defineComponent } from '@actview/runtime-core'

function User(props: { msg: string }) {
  return <span>{props.msg}</span>
}

const Compiled = defineComponent(function (props: { msg: string }) {
  return () => <span>{props.msg}</span>
})

const userFn: ComponentFunction<{ msg: string }> = User
const compiled: Component<{ msg: string }> = Compiled
const userTag: VNodeTypes = User
const compiledTag: VNodeTypes = Compiled

describe('单一组件视图', () => {
  it('用户函数与 defineComponent 产物都是合法 JSX 标签', () => {
    const a = <User msg="hi" />
    const b = <Compiled msg="hi" />
    expect(a).toBeTruthy()
    expect(b).toBeTruthy()
    expect(userFn).toBe(User)
    expect(compiled).toBe(Compiled)
    expect(userTag).toBe(User)
    expect(compiledTag).toBe(Compiled)
  })

  it('props 仍按各自类型检查', () => {
    // @ts-expect-error 用户函数组件：msg 必须为 string
    const bad1 = <User msg={123} />
    // @ts-expect-error defineComponent 产物：msg 必须为 string
    const bad2 = <Compiled msg={123} />
    expect(bad1).toBeTruthy()
    expect(bad2).toBeTruthy()
  })
})
