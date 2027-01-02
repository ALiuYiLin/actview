import {
  watch as vueWatch,
  type WatchOptions as VueWatchOptions,
  type WatchHandle,
  type WatchSource,
  type WatchCallback,
  type WatchEffect,
  type OnCleanup,
  type WatchScheduler,
  type WatchStopHandle,
} from './watch'
import { queuePostFlushCb, queuePreFlushCb } from './scheduler'

export type {
  WatchHandle,
  WatchSource,
  WatchCallback,
  WatchEffect,
  OnCleanup,
  WatchScheduler,
  WatchStopHandle,
}

export type ActviewFlush = 'pre' | 'post' | 'sync'

/**
 * ActView watch 选项：在 Vue reactivity watch 选项基础上增加 flush。
 * 显式传入 scheduler 时优先使用 scheduler，flush 被忽略。
 */
export interface WatchOptions<
  Immediate = boolean,
> extends VueWatchOptions<Immediate> {
  flush?: ActviewFlush
}

export type WatchCleanup = OnCleanup

export type WatchEffectOptions = Omit<
  WatchOptions,
  'immediate' | 'deep' | 'once'
>

/**
 * Vue watch 默认同步执行 job（effect.scheduler = job）；
 * ActView 用 scheduler 选项接管为 pre/post 队列。
 *
 * 注意：Vue 在 watchEffect 形态下会以 isFirstRun = true 调用 scheduler
 * 来完成首次运行；首次必须同步执行，否则会破坏 watchEffect 的立即执行语义。
 */
function createFlushScheduler(flush: ActviewFlush): WatchScheduler {
  let pending = false
  return (job, isFirstRun) => {
    if (isFirstRun || flush === 'sync') {
      job()
      return
    }
    if (pending) return
    pending = true
    const run = () => {
      pending = false
      job()
    }
    if (flush === 'post') queuePostFlushCb(run)
    else queuePreFlushCb(run)
  }
}

export function watch(
  source: WatchSource | WatchSource[] | WatchEffect | object,
  cb?: WatchCallback | null,
  options: WatchOptions = {},
): WatchHandle {
  const { flush = 'pre', scheduler, ...rest } = options
  const resolvedScheduler = scheduler ?? createFlushScheduler(flush)
  return vueWatch(source, cb, {
    ...rest,
    scheduler: resolvedScheduler,
  } as VueWatchOptions)
}

/**
 * watchEffect：立即同步执行并追踪依赖，后续触发走 flush 队列。
 * 复用 Vue watch 的 cb = null 形态（含 onWatcherCleanup）。
 */
export function watchEffect(
  effect: WatchEffect,
  options: WatchEffectOptions = {},
): WatchHandle {
  return watch(effect, null, options as WatchOptions)
}
