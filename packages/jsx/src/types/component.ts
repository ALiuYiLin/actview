// ============================================================
// 组件相关类型
//   - ComponentFunction：用户源码（编译前）写的组件，就是普通函数
//   - Component        ：编译产物与 defineComponent 的唯一组件视图
//   - ComponentTag     ：JSX 可接收的组件类型 = 用户函数 + 组件视图
// ============================================================

/** 用户源码（编译前）的组件函数：就是普通的 props => JSX */
export type ComponentFunction<P = any> = (props: P) => any

/**
 * 编译产物与 defineComponent 返回值的统一组件视图。
 * 运行时是 { __setup, name? } 普通对象；TypeScript 的 JSX 检查要求标签
 * 具有 call signature，因此在类型层提供调用签名（运行时不可调用）。
 */
export interface Component<P = any> {
  (props: P): any
  readonly __setup: (props: P, ctx?: any) => any
  readonly name?: string
}

/** JSX 标签可接受的组件：用户函数 + 组件对象视图 */
export type ComponentTag<P = any> = ComponentFunction<P> | Component<P>

/** VNode 的 type 字段允许的类型 */
export type VNodeTypes = string | symbol | ComponentTag<any>

/** 从组件类型推导 props：兼容用户函数与编译产物 */
export type PropsOf<T> = T extends {
  __setup: (props: infer P, ...args: any[]) => any
}
  ? P
  : T extends (props: infer P, ...args: any[]) => any
    ? P
    : {}
