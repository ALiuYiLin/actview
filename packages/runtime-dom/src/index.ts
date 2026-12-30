// ============================================================
// @actview/runtime-dom
//   DOM 平台运行时：DOM renderer、createApp、hydrate、useRootElement、
//   DOM 属性/样式/事件处理。re-export @actview/runtime-core，
//   与 Vue 的 @vue/runtime-dom 入口形态一致。
// ============================================================

// 对齐 Vue runtime-dom：把 DOM 类型加入 reactivity 的 Ref 解包豁免，
// 避免 ref<HTMLElement | null>() 被 UnwrapRef 递归展开成映射类型。
type DomType<T> = typeof globalThis extends { window: unknown } ? T : never

declare module '@actview/reactivity' {
  export interface RefUnwrapBailTypes {
    runtimeDOMBailTypes: DomType<Node | Window>
  }
}

export * from '@actview/runtime-core'
export * from './renderer'
export * from './createApp'
export * from './hydrate'
export * from './useRootElement'
export * from './transition'
