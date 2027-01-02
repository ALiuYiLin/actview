import type { RenderEffect } from './renderEffect'

// ============================================================
// ActView 组件调度器（不属于 Vue reactivity 内核）
//   依赖收集/批处理由 Vue 3.5 内核负责；这里只保留组件队列：
//   - 主队列：组件更新 effect，按 id 升序（父组件先于子组件）
//   - pre 队列：watch flush:'pre'（默认）
//   - post 队列：watch flush:'post'；渲染提交后执行
//   - 常驻 post 钩子：registerPostFlushHook（受控还原等）
//   - 递归更新检测：单轮内同一 job 执行超限 → 告警并跳过
//   - 异常隔离：单个 pre/job/post/post-hook 抛错只上报一次，不中断同轮调度
// ============================================================

/** 递归更新阈值（对齐 Vue RECURSION_LIMIT） */
const RECURSION_LIMIT = 100

const jobQueue: RenderEffect[] = []
const preFlushQueue: (() => void)[] = []
const pendingPostFlushCbs: (() => void)[] = []
const postFlushHooks: (() => void)[] = []
let isFlushing = false
let currentFlushPromise: Promise<void> | null = null

/** 已由上层错误链处理/上报的错误：调度器不重复记录 */
const handledErrors = new WeakSet<object>()

/** 标记错误已由上层错误链处理（runtime-core 的 handleError 调用） */
export function markErrorHandled(err: unknown) {
  if (err && (typeof err === 'object' || typeof err === 'function')) {
    handledErrors.add(err as object)
  }
}

/** 错误是否已由上层错误链处理（调度器去重） */
export function isErrorHandled(err: unknown): boolean {
  return (
    !!err &&
    (typeof err === 'object' || typeof err === 'function') &&
    handledErrors.has(err as object)
  )
}

type SchedulerPhase = 'pre' | 'job' | 'post' | 'post-hook' | 'flush'

function reportSchedulerError(err: unknown, phase: SchedulerPhase) {
  if (isErrorHandled(err)) return
  try {
    console.error(`[actview] 调度器 ${phase} 任务执行失败:`, err)
  } catch {
    // 日志通道自身失败也不能中断调度
  }
}

function runSafe(fn: () => void, phase: SchedulerPhase) {
  try {
    fn()
  } catch (err) {
    reportSchedulerError(err, phase)
  }
}

/** 主队列：effect 更新入队（去重 + id 升序插入） */
export function queueJob(effect: RenderEffect) {
  if (!effect.active) return
  if (jobQueue.includes(effect)) return
  const id = effect.id ?? 0
  let i = jobQueue.length - 1
  while (i >= 0 && (jobQueue[i].id ?? 0) > id) i--
  jobQueue.splice(i + 1, 0, effect)
  queueFlush()
}

function queueFlush() {
  if (!currentFlushPromise) {
    currentFlushPromise = Promise.resolve()
      .then(flushJobs)
      .catch((err) => {
        // 兜底：调度器内部异常也不允许形成未处理拒绝
        reportSchedulerError(err, 'flush')
      })
  }
}

/** watch flush:'pre'（默认）：组件更新前执行 */
export function queuePreFlushCb(cb: () => void) {
  preFlushQueue.push(cb)
  queueFlush()
}

/** watch flush:'post'：渲染提交后执行（一次性队列，每轮清空） */
export function queuePostFlushCb(cb: () => void) {
  pendingPostFlushCbs.push(cb)
  queueFlush()
}

/** 常驻 post-flush 钩子：每次渲染提交后都执行（受控还原等） */
export function registerPostFlushHook(cb: () => void) {
  postFlushHooks.push(cb)
}

/** 递归更新检测：单轮内同一 job 执行超限 → 告警并跳过（防无限循环） */
function checkRecursive(seen: Map<any, number>, fn: any): boolean {
  const count = (seen.get(fn) ?? 0) + 1
  if (count > RECURSION_LIMIT) {
    const inst = fn.instance
    console.warn(
      `[actview] 递归更新检测：${
        inst?.type?.name ? `组件 <${inst.type.name}> ` : ''
      }effect 不断修改自身依赖导致无限触发（已跳过该 job）`,
    )
    return true
  }
  seen.set(fn, count)
  return false
}

function flushJobs() {
  if (isFlushing) return
  isFlushing = true
  const seen = new Map<any, number>()
  try {
    while (jobQueue.length || preFlushQueue.length) {
      // pre 队列：组件更新前执行（可能执行中又入队）
      if (preFlushQueue.length) {
        const cbs = preFlushQueue.splice(0)
        for (const cb of cbs) {
          if (checkRecursive(seen, cb)) continue
          runSafe(cb, 'pre')
        }
      }
      const job = jobQueue.shift()
      if (!job || !job.active) continue
      if (checkRecursive(seen, job)) continue
      runSafe(() => job.run(), 'job')
    }
  } finally {
    isFlushing = false
    currentFlushPromise = null
    try {
      flushPostFlushCbs(seen)
    } finally {
      // 执行中重新入队的任务 → 下一轮微任务继续（避免深栈递归）
      if (
        jobQueue.length ||
        preFlushQueue.length ||
        pendingPostFlushCbs.length
      ) {
        queueFlush()
      }
    }
  }
}

function flushPostFlushCbs(seen: Map<any, number>) {
  // post 队列：渲染提交后（一次性）
  const cbs = pendingPostFlushCbs.splice(0)
  for (const cb of cbs) {
    if (checkRecursive(seen, cb)) continue
    runSafe(cb, 'post')
  }
  // 常驻钩子（受控还原等）
  for (const hook of postFlushHooks) {
    runSafe(hook, 'post-hook')
  }
}

/** 返回本轮 flush 结束后的 Promise；传入回调则在其后执行 */
export function nextTick<T = void>(cb?: () => T): Promise<T | void> {
  const p = currentFlushPromise ?? Promise.resolve()
  return cb ? p.then(cb) : p
}
