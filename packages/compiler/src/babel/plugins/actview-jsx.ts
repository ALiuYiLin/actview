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
  return (api: any, _options?: any, dirname?: string) => {
    const plugin = (transform as any)(
      api,
      {
        runtime: 'automatic',
        importSource: '@actview/jsx',
      },
      dirname,
    )
    // 官方 JSX transform 会在 manipulateOptions 中无条件追加 'jsx' parser 插件；
    // .ts 文件里 `<T>(x: T) => x` 这类泛型箭头会被误判为 JSX。
    // 这里针对 .ts 移除 jsx parser 插件（TS 本身不允许 .ts 中出现 JSX 语法）。
    const originalManipulateOptions = plugin.manipulateOptions
    plugin.manipulateOptions = (opts: any, parserOpts: any) => {
      originalManipulateOptions?.(opts, parserOpts)
      const filename: string = opts?.filename ?? ''
      if (/\.ts$/i.test(filename.split('?')[0])) {
        parserOpts.plugins = parserOpts.plugins.filter(
          (p: any) =>
            p !== 'jsx' && !(Array.isArray(p) && p[0] === 'jsx'),
        )
      }
    }
    return plugin
  }
}
