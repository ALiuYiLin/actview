// ============================================================
// @actview/compiler — Babel 导出入口
// ============================================================

export { default as defineComponentPlugin } from './babel-plugin.ts'
export { default } from './babel-plugin.ts'

// 共享 Babel 宿主壳（Vite 插件复用）
export {
  createBabelTransform,
  createBabelItem,
  transformWithBabel,
  isExcludedTransform,
} from './babel-host.ts'
export type {
  BabelHostResult,
  BabelTransformOptions,
} from './babel-host.ts'
