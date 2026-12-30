// ============================================================
// @actview/jsx — 包入口
// ============================================================

// 引入全局 JSX 类型增强（JSX.IntrinsicElements 等），
// 构建后该副作用 import 会保留在 d.ts 中，消费方加载即全局生效
import './global.js'

export {
  jsx,
  jsxs,
  jsxDEV,
  createElement,
  isValidElement,
  Fragment,
  ACTVIEW_ELEMENT_TYPE,
  ACTVIEW_FRAGMENT_TYPE
} from './runtime/factory.js'

// types/ 汇总公共类型（内部组件类型不从公共入口导出）
export * from './types/index.js'
