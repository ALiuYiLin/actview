// ============================================================
// 组件类型分层回归
//   - 用户源码组件：普通函数（ComponentFunction）
//   - 编译产物：defineComponent 返回的 JSX 视图
//   - JSX.ElementType = VNodeTypes，公共入口不导出 ComponentType
// ============================================================

import { describe, it, expect } from 'vitest'
import type { ComponentFunction, VNodeTypes } from '@actview/jsx'
// @ts-expect-error ComponentType 是内部类型，不从公共入口导出
import type { ComponentType } from '@actview/jsx'
// @ts-expect-error 内部类型不再提供 @actview/jsx/internal 子路径
import type { ComponentObject } from '@actview/jsx/internal'
import { defineComponent } from '@actview/runtime-core'

function User(props: { msg: string }) {
  return <span>{props.msg}</span>
}

const Compiled = defineComponent(function (props: { msg: string }) {
  return () => <span>{props.msg}</span>
})

const userFn: ComponentFunction<{ msg: string }> = User
const userTag: VNodeTypes = User
const compiledTag: VNodeTypes = Compiled

describe('组件类型分层', () => {
  it('用户函数与 defineComponent 产物都是合法 JSX 标签', () => {
    const a = <User msg="hi" />
    const b = <Compiled msg="hi" />
    expect(a).toBeTruthy()
    expect(b).toBeTruthy()
    expect(userFn).toBe(User)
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
