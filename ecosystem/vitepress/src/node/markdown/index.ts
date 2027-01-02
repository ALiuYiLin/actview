// ActView VitePress 的 Markdown→HTML 入口。
//
// 这一阶段只暴露 HTML 渲染能力：createMarkdownRenderer 返回带 VitePress
// Markdown 扩展的 markdown-it 实例，renderMarkdownToHtml 返回字符串 HTML。
// 不把页面转换为 ActView JSX，也不在 Markdown 中执行组件或响应式表达式。

import { createMarkdownRenderer, type MarkdownOptions } from './markdown'

export {
  createMarkdownRenderer,
  disposeMdItInstance,
  type MarkdownOptions,
  type MarkdownRenderer,
} from './markdown'

/**
 * 渲染一份 Markdown 为 HTML。
 *
 * 说明：
 *   - 仅返回 HTML 字符串，不生成 ActView 组件模块；
 *   - 需要复用渲染器/自定义 srcDir/logger 时，直接调用 createMarkdownRenderer；
 *   - `env` 只供 markdown-it 插件读写元数据，不参与组件生成。
 */
export async function renderMarkdownToHtml(
  source: string,
  options: MarkdownOptions = {},
  env: Record<string, unknown> = {},
): Promise<string> {
  const md = await createMarkdownRenderer(process.cwd(), options)
  return md.renderAsync(source, env)
}
