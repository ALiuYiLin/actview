import {
  EffectFlags,
  ReactiveEffect,
  type DebuggerEvent,
  type ReactiveEffectRunner,
} from './effect'

// ============================================================
// ActView 组件更新用的 effect 适配层
//   Vue 3.5 的 ReactiveEffect 是 flags/Subscriber 模型：
//   - 没有旧版 active / id 字段
//   - scheduler 调用时不传参数（this.scheduler()）
//   - 组件 render effect 由 runtime-core 设置 ALLOW_RECURSE，
//     允许渲染期内对依赖的写入再次排队（模板 ref / Suspense 等依赖此行为）
//   render 层仍依赖 id 排序、active 判断与 effect.stop()，
//   这里用 RenderEffect 薄包装保持 render 契约稳定。
// ============================================================

let renderEffectId = 0

export interface RenderEffectOptions {
  scheduler?: (effect: RenderEffect) => void
  instance?: any
  onStop?: () => void
  onTrack?: (event: DebuggerEvent) => void
  onTrigger?: (event: DebuggerEvent) => void
  /** 是否允许渲染执行期间再次触发（Vue 组件 render effect 为 true） */
  allowRecurse?: boolean
}

export class RenderEffect {
  /** 创建序 id：父子组件按挂载顺序更新（父先于子） */
  readonly id = ++renderEffectId
  /** 关联的组件实例（调试/递归告警用） */
  instance?: any
  private readonly runner: ReactiveEffectRunner

  constructor(runner: ReactiveEffectRunner) {
    this.runner = runner
  }

  /** 底层 Vue ReactiveEffect（需要 flags/deps 时使用） */
  get inner(): ReactiveEffect {
    return this.runner.effect
  }

  /** 是否仍在响应（stop 后为 false） */
  get active(): boolean {
    return !!(this.inner.flags & EffectFlags.ACTIVE)
  }

  run(): any {
    return this.runner()
  }

  stop(): void {
    this.inner.stop()
  }

  pause(): void {
    this.inner.pause()
  }

  resume(): void {
    this.inner.resume()
  }
}

export interface RunEffectOptions {
  scheduler?: (effect: RenderEffect) => void
  /** 关联的组件实例（onRenderTracked / onRenderTriggered / 递归告警用） */
  instance?: any
  onStop?: () => void
  /** 允许执行期间再次触发；组件 render effect 传 true（Vue runtime-core 语义） */
  allowRecurse?: boolean
}

export function runEffect(
  fn: () => void,
  options?: RunEffectOptions,
): RenderEffect {
  const instance = options?.instance
  const inner = new ReactiveEffect(fn)
  if (instance) {
    inner.onTrack = (event: DebuggerEvent) => {
      const hooks = instance.renderTracked
      if (hooks && hooks.length) {
        for (const hook of hooks) hook(event)
      }
    }
    inner.onTrigger = (event: DebuggerEvent) => {
      const hooks = instance.renderTriggered
      if (hooks && hooks.length) {
        for (const hook of hooks) hook(event)
      }
    }
  }
  if (options?.onStop) inner.onStop = options.onStop
  if (options?.allowRecurse) inner.flags |= EffectFlags.ALLOW_RECURSE

  const runner = inner.run.bind(inner) as ReactiveEffectRunner
  runner.effect = inner
  // 关键：RenderEffect 必须在首次运行前创建，否则子组件在父组件首次
  // 渲染期间先拿到更小的 id，会破坏“父先于子更新”的队列顺序。
  const wrapper = new RenderEffect(runner)
  wrapper.instance = instance
  inner.scheduler = options?.scheduler
    ? () => options.scheduler!(wrapper)
    : undefined

  try {
    inner.run()
  } catch (err) {
    inner.stop()
    throw err
  }
  return wrapper
}
