import { pauseTracking, resetTracking } from '@actview/reactivity'

/**
 * 更新组件实例上的 props（普通对象），返回是否有变更。
 *
 * 本函数在父组件渲染 effect 上下文中执行，若读取代理触发 track，
 * 父 effect 会被污染性地订阅到子组件 props（子 props 写入 → 父重渲染
 * → 又写子 props → 自激死循环）。写入的 trigger 不受 pauseTracking 影响。
 */
export function updateProps(oldProps: any, newProps: any): boolean {
  newProps = newProps || {}
  let changed = false
  pauseTracking()
  try {
    for (const key in newProps) {
      if (key === 'key' || key === 'ref') continue
      if (!Object.is(oldProps[key], newProps[key])) {
        oldProps[key] = newProps[key]
        changed = true
      }
    }
    // 移除父组件不再传递的 props
    for (const key in oldProps) {
      if (key === 'key' || key === 'ref') continue
      if (!(key in newProps)) {
        delete oldProps[key]
        changed = true
      }
    }
  } finally {
    resetTracking()
  }
  return changed
}
