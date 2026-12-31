// ============================================================
// actview 公共 API：运行时内核模块
//   组件定义、生命周期、Context 与 props。
// ============================================================

export {
  defineComponent,
  onBeforeMount,
  onMounted,
  onBeforeUpdate,
  onUpdated,
  onBeforeUnmount,
  onUnmounted,
  onActivated,
  onDeactivated,
  onErrorCaptured,
  onServerPrefetch,
  onRenderTracked,
  onRenderTriggered,
  useContext,
  useId,
  useProp,
  useProps,
  getCurrentInstance,
  createContext,
} from '@actview/runtime-core'

export type {
  SetupContext,
  ComponentOptions,
  Context,
} from '@actview/runtime-core'
