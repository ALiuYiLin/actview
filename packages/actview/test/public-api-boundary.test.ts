// ============================================================
// 公共聚合边界回归：
//   - runtime-core / runtime-dom / reactivity 根入口提供内部共享能力
//   - actview 只聚合公共 API，不泄漏这些内部能力
// ============================================================

import { describe, it, expect } from 'vitest'
import * as actview from 'actview'
import * as runtimeCore from '@actview/runtime-core'
import * as runtimeDom from '@actview/runtime-dom'
import * as reactivity from '@actview/reactivity'

describe('actview 公共聚合边界', () => {
  it('内部包根入口提供运行时共享能力', () => {
    expect(typeof runtimeCore.mountComponent).toBe('function')
    expect(typeof runtimeCore.updateProps).toBe('function')
    expect(typeof runtimeDom.patch).toBe('function')
    expect(typeof runtimeDom.hydrateRoot).toBe('function')
    expect(typeof reactivity.runEffect).toBe('function')
    expect(typeof reactivity.queueJob).toBe('function')
  })

  it('actview 不聚合内部运行时能力', () => {
    expect('mountComponent' in actview).toBe(false)
    expect('updateProps' in actview).toBe(false)
    expect('patch' in actview).toBe(false)
    expect('hydrateRoot' in actview).toBe(false)
    expect('runEffect' in actview).toBe(false)
    expect('queueJob' in actview).toBe(false)
  })

  it('Context 公共 API 对齐 React 风格', () => {
    expect(typeof actview.createContext).toBe('function')
    expect(typeof actview.useContext).toBe('function')
    expect('provide' in actview).toBe(false)
    expect('useInjects' in actview).toBe(false)
  })
})
