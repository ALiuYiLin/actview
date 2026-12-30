// ============================================================
// @actview/runtime-dom
//   DOM 平台运行时公共入口：createApp、hydrate，并 re-export
//   @actview/runtime-core 的公共 API（入口形态对齐 @vue/runtime-dom）。
//   底层 renderer / hydrate / transition 能力见 ./internal。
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
export { createApp, type App } from './createApp'
export { hydrate } from './hydrate'
