// ============================================================
// 公共 / 内部入口边界回归：
//   - 内部 API 不再从包根导出
//   - 内部类型只从 ./internal 导出
//   - 运行时包通过 internal 子路径可用
// ============================================================

import { describe, it, expect } from 'vitest'
import type { ComponentInstance, VNode } from '@actview/runtime-core'
import {
  runEffect,
  type RenderEffect,
} from '@actview/reactivity/internal'
import {
  mountComponent,
  type InternalVNode,
  type InternalComponentInstance,
} from '@actview/runtime-core/internal'
import { patch } from '@actview/runtime-dom/internal'
import * as runtimeCore from '@actview/runtime-core'
import * as runtimeDom from '@actview/runtime-dom'
import * as reactivity from '@actview/reactivity'

// @ts-expect-error 内部挂载依赖不再从 runtime-core 公共入口导出
import type { RendererDeps } from '@actview/runtime-core'
// @ts-expect-error 调度适配层不再从 reactivity 公共入口导出
import type { RenderEffect as PublicRenderEffect } from '@actview/reactivity'
// @ts-expect-error hydrate 内部游标不再从 runtime-dom 公共入口导出
import type { HydrateCursor } from '@actview/runtime-dom'

describe('公共 / 内部入口边界', () => {
  it('公共入口不泄漏内部 API', () => {
    expect('mountComponent' in runtimeCore).toBe(false)
    expect('updateProps' in runtimeCore).toBe(false)
    expect('getBuiltin' in runtimeCore).toBe(false)
    expect('patch' in runtimeDom).toBe(false)
    expect('hydrateRoot' in runtimeDom).toBe(false)
    expect('registerTransitionLeave' in runtimeDom).toBe(false)
    expect('runEffect' in reactivity).toBe(false)
    expect('queueJob' in reactivity).toBe(false)
    expect('markErrorHandled' in reactivity).toBe(false)
  })

  it('internal 子路径可访问内部能力', () => {
    expect(typeof mountComponent).toBe('function')
    expect(typeof patch).toBe('function')
    expect(typeof runEffect).toBe('function')
    const effect = {} as RenderEffect
    expect(effect).toBeTruthy()
  })

  it('内部字段只存在于 internal 类型', () => {
    const publicVNode = {} as VNode
    const internalVNode: InternalVNode = publicVNode
    expect(internalVNode.__avChildren?.length ?? 0).toBe(0)

    // @ts-expect-error 公共 VNode 不声明运行时内部字段
    publicVNode.__avChildren

    const instance = {} as InternalComponentInstance
    expect(instance.errorRef?.value).toBeUndefined()
    expect(instance.suspenseCtx).toBeUndefined()

    const publicInstance = {} as ComponentInstance
    // @ts-expect-error errorRef 只在 InternalComponentInstance 上
    publicInstance.errorRef
  })
})
