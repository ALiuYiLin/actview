import type { RenderEffect } from './renderEffect'

// ============================================================
// ActView 组件调度器（不属于 Vue reactivity 内核）
//   依赖收集/批处理由 Vue 3.5 内核负责；这里只保留组件队列：
//   - 主队列：组件更新 effect，按 id 升序（父组件先于子组件）
//   - pre 队列：watch flush:'pre'（默认）
//   - post 队列：watch flush:'post'；渲染提交后执行
//   - 常驻 post 钩子：registerPostFlushHook（受控还原等）
//   - 递归更新检测：单轮内同一 job 执行超限 → 告警并跳过
// ============================================================

/** 递归更新阈值（对齐 Vue RECURSION_LIMIT） */
const RECURSION_LIMIT = 100

const jobQueue: RenderEffect[] = []
const preFlushQueue: (() => void)[] = []
const pendingPostFlushCbs: (() => void)[] = []
const postFlushHooks: (() => void)[] = []
let isFlushing = false
let currentFlushPromise: Promise<void> | null = null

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
    currentFlushPromise = Promise.resolve().then(flushJobs)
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
          cb()
        }
      }
      const job = jobQueue.shift()
      if (!job || !job.active) continue
      if (checkRecursive(seen, job)) continue
      job.run()
    }
  } finally {
    isFlushing = false
    currentFlushPromise = null
    // post 队列：渲染提交后（一次性）
    if (pendingPostFlushCbs.length) {
      const cbs = pendingPostFlushCbs.splice(0)
      for (const cb of cbs) {
        if (checkRecursive(seen, cb)) continue
        cb()
      }
    }
    // 常驻钩子（受控还原等）
    for (const hook of postFlushHooks) hook()
    // 执行中重新入队的任务 → 下一轮微任务继续（避免深栈递归）
    if (jobQueue.length || preFlushQueue.length || pendingPostFlushCbs.length) {
      queueFlush()
    }
  }
}

/** 返回本轮 flush 结束后的 Promise；传入回调则在其后执行 */
export function nextTick<T = void>(cb?: () => T): Promise<T | void> {
  const p = currentFlushPromise ?? Promise.resolve()
  return cb ? p.then(cb) : p
}
