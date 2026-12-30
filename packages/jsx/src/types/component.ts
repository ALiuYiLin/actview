// ============================================================
// 组件相关类型
//   - ComponentFunction：用户源码（编译前）写的组件，就是普通函数
//   - ComponentObject  ：编译产物在运行时的真实形状 { __setup }（内部）
//   - ComponentType    ：内部 JSX 标签视图（TS 要求组件标签有 call signature）
//   - ComponentTag     ：JSX 可接收的组件类型 = 用户函数 + 编译产物视图
// ============================================================

/** 用户源码（编译前）的组件函数：就是普通的 props => JSX */
export type ComponentFunction<P = any> = (props: P) => any

/** 编译产物在运行时的真实形状（内部类型，不通过 @actview/jsx 公共入口导出） */
export interface ComponentObject<P = any> {
  readonly __setup: (props: P, ctx?: any) => any
  readonly name?: string
}

/**
 * 内部 JSX 标签视图。
 * 运行时仍是 ComponentObject，但 TypeScript 的 JSX 检查要求标签类型具有
 * call signature，因此在类型层补一个调用签名（不是运行时真的可调用）。
 */
export type ComponentType<P = any> = ComponentObject<P> & ((props: P) => any)

/** JSX 标签可接受的组件：用户函数 + 已编译组件的 JSX 视图 */
export type ComponentTag<P = any> = ComponentFunction<P> | ComponentType<P>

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
