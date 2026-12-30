import transformJsx from '@babel/plugin-transform-react-jsx'
import transformJsxDev from '@babel/plugin-transform-react-jsx-development'

export interface ActviewJsxPluginOptions {
  /** true 使用 jsxDEV（@actview/jsx/jsx-dev-runtime），false 使用 jsx/jsxs */
  development?: boolean
}

/**
 * 对官方 Babel JSX transform 的薄封装：
 * 只固定 ActView 的 automatic runtime + importSource，标准 JSX 语义交给 Babel。
 */
export function createActviewJsxPlugin(options: ActviewJsxPluginOptions = {}) {
  const transform = options.development ? transformJsxDev : transformJsx
  return (api: any, _options?: any, dirname?: string) =>
    (transform as any)(
      api,
      {
        runtime: 'automatic',
        importSource: '@actview/jsx',
      },
      dirname,
    )
}
