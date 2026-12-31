// ============================================================
// createContext — React 风格上下文
//
//   const ThemeCtx = createContext(defaultTheme)
//
//   // Provider（两种写法等价）：
//   //   <ThemeCtx.Provider value={state}>...</ThemeCtx.Provider>
//   //   <ThemeCtx value={state}>...</ThemeCtx>          （React 19 风格）
//   // 消费：
//   //   const state = useContext(ThemeCtx)
//
// 契约（store-as-is，对齐 React Context 的传值语义）:
//   - Provider 只做「原样存储」——不包 ref、不建内部 state、不 watch 同步。
//   - 想要响应式？把【响应式的东西】传进来并在树中保持引用稳定:
//       · reactive 对象        <Ctx.Provider value={state} />
//       · ref 装在对象/数组里   <Ctx.Provider value={{ count }} />
//       · ref 本体直传          <Ctx.Provider value={count} />
//   - 消费端在 setup / render 中读取这些响应式数据 → 依赖自动收集 → 触发更新。
//   - 就近覆盖:内层 Provider 写入自己的 contextValues（复制父表），
//     父组件与兄弟组件不受影响。
//   - 无 Provider 时使用 createContext 的 defaultValue。
// ============================================================

import type { Component } from '@actview/jsx'
import { defineComponent } from './component'
import { getCurrentInstance } from './lifecycle'
import { createFragmentVNode } from './vnode'
import type { Reactive } from '@actview/reactivity'

export interface ContextProviderProps<T> {
  value?: T
  children?: any
}

/** 上下文对象：本身可作 Provider（<Ctx value>），也可 .Provider */
export interface Context<T> extends Component<ContextProviderProps<T>> {
  /** <Ctx.Provider value={v}> 经典写法 */
  readonly Provider: Component<ContextProviderProps<T>>
}

const contextDefaults = new WeakMap<Context<any>, unknown>()

/**
 * 写入当前组件的 Context 值表。
 * 仅由 Context.Provider 内部调用；每次写入复制顶层 Map，避免影响父/兄弟组件。
 */
function setContextValue<T>(context: Context<T>, value: T): void {
  const instance = getCurrentInstance()
  if (!instance) {
    console.warn('[actview] Context.Provider 必须在组件中使用')
    return
  }
  const next = new Map(instance.contextValues)
  next.set(context as Context<any>, value)
  instance.contextValues = next
}

/** 读取当前组件可见的 Context 值（setup 与 render 均可调用） */
export function useContext<T>(context: Context<T>): T {
  const values = getCurrentInstance()?.contextValues
  const key = context as Context<any>
  if (values?.has(key)) return values.get(key) as T
  return contextDefaults.get(key) as T
}

/**
 * 创建上下文：返回 Context 对象本身作为标签/Provider。
 * defaultValue 仅在组件树中没有对应 Provider 时生效。
 *
 * 类型重载（配合 store-as-is 契约）：
 *  - 对象默认值必须为 Reactive<T>（reactive() 的产物）——编译期强制
 *    「上下文默认值是响应式代理」,杜绝「传字面量快照对象、后续变化不传播」
 *    的错误；原始值（string/number/boolean…）与 undefined 走宽松重载。
 *  - 注意:这只约束【默认值】;<Ctx.Provider value> 端的快照风险属运行期
 *    行为（每次渲染新字面量）,类型层无法判定,靠契约与文档约束。
 */
export function createContext<T extends object>(
  defaultValue: Reactive<T>,
): Context<T>
export function createContext<T>(defaultValue: T): Context<T>
export function createContext(defaultValue: any): Context<any> {
  let ctx!: Context<any>

  const provider = defineComponent(
    function (props: ContextProviderProps<any>) {
      setContextValue(
        ctx,
        props.value === undefined ? defaultValue : props.value,
      )
      return () => createFragmentVNode(props.children ?? null)
    },
    'ActViewContext.Provider',
  )

  ctx = {
    __setup: (provider as any).__setup,
    name: 'ActViewContext',
    Provider: provider,
  } as Context<any>

  contextDefaults.set(ctx, defaultValue)
  return ctx
}
