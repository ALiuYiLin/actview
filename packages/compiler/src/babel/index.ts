// ============================================================
// @actview/compiler — Babel 导出入口
// ============================================================

export { default as defineComponentPlugin } from './plugins/index.ts'
export { default } from './plugins/index.ts'
export { createActviewJsxPlugin } from './plugins/index.ts'
export type { ActviewJsxPluginOptions } from './plugins/index.ts'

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
