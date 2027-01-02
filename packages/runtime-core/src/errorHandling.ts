import type {
  ComponentInstance,
  InternalComponentInstance,
} from './instance-types'
import { markErrorHandled } from '@actview/reactivity'

export type ErrorType = string

/**
 * 在组件上下文中执行函数，同步异常交给 handleError。
 */
export function callWithErrorHandling(
  fn: Function,
  instance: ComponentInstance | null | undefined,
  type: ErrorType,
  args?: unknown[],
): any {
  try {
    return args ? fn(...args) : fn()
  } catch (err) {
    handleError(err, instance, type)
  }
}

/**
 * 执行函数并捕获同步异常与返回 Promise 的异步拒绝。
 * 生命周期 hook 的 wrapper 使用此函数，避免单个 hook 异常直接破坏调用方流程。
 */
export function callWithAsyncErrorHandling(
  fn: Function,
  instance: ComponentInstance | null | undefined,
  type: ErrorType,
  args?: unknown[],
): any {
  const res = callWithErrorHandling(fn, instance, type, args)
  if (res && typeof res.then === 'function') {
    res.catch((err: any) => {
      // 异步拒绝已进入错误链：不再二次抛出，避免产生新的未处理拒绝
      handleError(err, instance, type, false)
    })
  }
  return res
}

/**
 * 组件错误处理：
 *   - onErrorCaptured 从【父组件】开始向上查找（Vue 语义：组件不能捕获自己的错误）
 *   - ErrorBoundary（errorRef）继续使用 ActView 的边界组件协议
 *   - 无捕获时沿用 ActView 的“渲染错误向上抛出”策略
 *   - rethrow=false 时仅供异步拒绝路径使用：已上报/捕获后不再二次抛出
 */
export function handleError(
  err: unknown,
  instance: ComponentInstance | null | undefined,
  type: ErrorType = 'render',
  rethrow = true,
): void {
  const info = !type || type === 'render' ? 'render' : `hook:${type}`
  const internal = instance as InternalComponentInstance | null | undefined

  // errorCaptured：从错误组件的父节点开始向上传播
  let cur = internal?.parent ?? null
  while (cur) {
    const hooks = cur.errorCaptured
    if (hooks && hooks.length) {
      for (const hook of hooks) {
        const result = hook(err, instance, info)
        if (result === false) {
          markErrorHandled(err)
          return
        }
      }
    }
    cur = cur.parent
  }

  // ErrorBoundary：同样不捕获组件自身的错误
  let boundary: InternalComponentInstance | null = null
  let candidate = internal?.parent ?? null
  while (candidate) {
    if (candidate.errorRef) {
      boundary = candidate
      break
    }
    candidate = candidate.parent
  }
  const errorRef = boundary?.errorRef
  if (boundary && errorRef && errorRef.value == null) {
    errorRef.value = err
    boundary.update?.()
    markErrorHandled(err)
  } else {
    const appErrorHandler = internal?.appContext?.config.errorHandler
    if (appErrorHandler) {
      try {
        appErrorHandler(err, instance, info)
      } catch (handlerError) {
        console.error(
          '[actview] app.config.errorHandler 执行失败:',
          handlerError,
        )
      } finally {
        markErrorHandled(err)
      }
      return
    }
    const label = info === 'render' ? '组件渲染错误' : `组件 ${info} 错误`
    console.error(`[actview] ${label}:`, err)
    markErrorHandled(err)
    if (rethrow) throw err
  }
}
