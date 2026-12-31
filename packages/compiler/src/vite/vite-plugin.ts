// ============================================================
// Vite 插件
// .tsx/.ts/.js 文件在 esbuild 之前过一遍 Babel：
//   1. defineComponentPlugin：ActView 组件包装
//   2. 官方 JSX transform：JSX → @actview/jsx 自动运行时
// ============================================================

import {
  createActviewJsxPlugin,
  createBabelTransform,
  defineComponentPlugin,
} from '../babel/index.ts'
import type { BabelTransformOptions } from '../babel/index.ts'

export interface ActviewPluginOptions {
  /**
   * Babel 宿主壳排除规则透传（node_modules 硬排除，不可覆盖）。
   * 源码分发库包需要现场编译时：vite config 里 alias 到包源码 +
   * optimizeDeps.exclude，让路径脱离 node_modules 段即可正常转换。
   */
  babel?: BabelTransformOptions
  /** 是否使用 jsxDEV 开发运行时；默认由 Vite serve / mode 自动判断 */
  development?: boolean
}

export function actviewPlugin(options: ActviewPluginOptions = {}) {
  let transform: ReturnType<typeof createBabelTransform> | null = null

  const createTransform = (development: boolean) =>
    createBabelTransform(
      [defineComponentPlugin, createActviewJsxPlugin({ development })],
      options.babel,
    )

  const getTransform = () =>
    (transform ??= createTransform(options.development ?? false))

  return {
    name: 'actview-transform',
    enforce: 'pre' as const,
    configResolved(config: any) {
      const development =
        options.development ??
        (config.command === 'serve' || config.mode === 'development')
      transform = createTransform(development)
    },
    async transform(code: string, id: string) {
      // rolldown-vite dev 的模块 id 带 ?t= 时间戳 query（HMR），剥掉再判断扩展名，
      // 否则 `id.endsWith('.tsx')` 永不匹配、Babel 转换不执行 → 组件以裸函数
      // 进入 ActView 运行时（只认 { __setup } VNode）→ createElement('function ...')
      const cleanId = id.split('?')[0]
      // 也处理 .js 与 .ts；严格组件规则要求源码中仍是原始 JSX，
      // 已降级为 _jsx() 的编译产物不会被当作 JSX 组件包装。
      // （.ts 按 TypeScript 解析，避免 <T> 泛型箭头被误判为 JSX；
      //  JSX 语法请写在 .tsx 中）。
      // node_modules 下的文件由宿主壳硬排除（不转换，依赖已由 esbuild
      // 预构建）；源码分发库包需要现场编译时，在 vite config 里 alias 到
      // 包源码 + optimizeDeps.exclude，使路径脱离 node_modules 段。
      if (
        !cleanId.endsWith('.tsx') &&
        !cleanId.endsWith('.ts') &&
        !cleanId.endsWith('.js')
      ) {
        return null
      }

      const result = getTransform()(code, cleanId)
      if (!result) return null
      return {
        code: result.code,
        map: result.map as any,
      }
    },
  }
}
