// 对齐 Vue runtime-dom：把 DOM 类型加入 reactivity 的 Ref 解包豁免，
// 避免 ref<HTMLElement | null>() 被 UnwrapRef 递归展开成映射类型。
type DomType<T> = typeof globalThis extends { window: unknown } ? T : never

declare module '@actview/reactivity' {
  export interface RefUnwrapBailTypes {
    runtimeDOMBailTypes: DomType<Node | Window>
  }
}

export {}
