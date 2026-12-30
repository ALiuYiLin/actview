// ============================================================
// 调度器异常隔离：
//   pre / job / post / post-hook 单点失败不阻断同轮调度；
//   已由上层错误链处理的错误不重复记录；nextTick 正常 resolve。
// ============================================================

import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  queueJob,
  queuePreFlushCb,
  queuePostFlushCb,
  registerPostFlushHook,
  markErrorHandled,
  isErrorHandled,
} from '@actview/reactivity/internal'
import { nextTick, reactive, watch } from '@actview/reactivity'

// 常驻 post hook 是全局注册的：用可控开关测试抛错隔离
const hookState = { throwFirst: false, calls: [] as string[] }
registerPostFlushHook(() => {
  hookState.calls.push('hook-1')
  if (hookState.throwFirst) throw new Error('post-hook boom')
})
registerPostFlushHook(() => {
  hookState.calls.push('hook-2')
})

afterEach(() => {
  hookState.throwFirst = false
  hookState.calls.length = 0
  vi.restoreAllMocks()
})

describe('调度器异常隔离', () => {
  it('pre 回调抛错：后续 pre 回调与主队列 job 仍执行，nextTick 正常 resolve', async () => {
    const log: string[] = []
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const job1 = { active: true, id: 1, run: () => log.push('job-1') }
    const job2 = { active: true, id: 2, run: () => log.push('job-2') }

    queuePreFlushCb(() => {
      throw new Error('pre boom')
    })
    queuePreFlushCb(() => log.push('pre-2'))
    queueJob(job1 as any)
    queueJob(job2 as any)

    await expect(nextTick()).resolves.toBeUndefined()
    expect(log).toEqual(['pre-2', 'job-1', 'job-2'])
    expect(spy).toHaveBeenCalledTimes(1)
    expect(String(spy.mock.calls[0][0])).toContain('[actview] 调度器 pre')
  })

  it('job 抛错：后续 job 仍执行', async () => {
    const log: string[] = []
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const bad = {
      active: true,
      id: 1,
      run: () => {
        throw new Error('job boom')
      },
    }
    const good = { active: true, id: 2, run: () => log.push('good-job') }

    queueJob(bad as any)
    queueJob(good as any)
    await nextTick()

    expect(log).toEqual(['good-job'])
    expect(spy).toHaveBeenCalledTimes(1)
    expect(String(spy.mock.calls[0][0])).toContain('[actview] 调度器 job')
  })

  it('post 回调抛错：后续 post 回调与常驻 post hook 仍执行', async () => {
    const log: string[] = []
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    queuePostFlushCb(() => {
      throw new Error('post boom')
    })
    queuePostFlushCb(() => log.push('post-2'))
    await nextTick()

    expect(log).toEqual(['post-2'])
    expect(hookState.calls).toEqual(['hook-1', 'hook-2'])
    expect(spy).toHaveBeenCalledTimes(1)
    expect(String(spy.mock.calls[0][0])).toContain('[actview] 调度器 post')
  })

  it('常驻 post hook 抛错：后续常驻 hook 仍执行', async () => {
    hookState.throwFirst = true
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    queuePostFlushCb(() => {})
    await nextTick()

    expect(hookState.calls).toEqual(['hook-1', 'hook-2'])
    expect(spy).toHaveBeenCalledTimes(1)
    expect(String(spy.mock.calls[0][0])).toContain('[actview] 调度器 post-hook')
  })

  it('已由上层错误链处理的错误，调度器不重复记录', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const err = new Error('handled elsewhere')
    markErrorHandled(err)
    expect(isErrorHandled(err)).toBe(true)

    queuePostFlushCb(() => {
      throw err
    })
    await nextTick()

    expect(spy).not.toHaveBeenCalled()
  })

  it('未标记的错误由调度器记录一次', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    queuePreFlushCb(() => {
      throw new Error('unhandled')
    })
    await nextTick()

    expect(spy).toHaveBeenCalledTimes(1)
    expect(String(spy.mock.calls[0][0])).toContain('[actview] 调度器 pre')
  })

  it('post 回调抛错后，本轮新入队的任务仍在下一轮执行', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    let ran = false

    queuePostFlushCb(() => {
      throw new Error('post boom')
    })
    queuePostFlushCb(() => {
      queuePostFlushCb(() => {
        ran = true
      })
    })

    await nextTick()
    await nextTick()
    expect(ran).toBe(true)
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it("flush: 'sync' 的 watch 回调抛错仍同步抛出", () => {
    const state = reactive({ n: 0 })
    watch(
      () => state.n,
      () => {
        throw new Error('sync boom')
      },
      { flush: 'sync' },
    )
    expect(() => {
      state.n++
    }).toThrow('sync boom')
  })
})
