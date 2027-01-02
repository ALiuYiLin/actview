// 作者 JSX / `<script>` 区域识别层的对外入口。
//
// 注册顺序:识别规则(regions)→ 交接输出(handoff)。

import type { MarkdownItAsync } from 'markdown-it-async'

import { registerRegionRenderer } from './handoff'
import { registerRegionRules, type RegionOptions } from './regions'

export type {
  EndStrategy,
  RegionKind,
  RegionMeta,
  RegionOptions as JsxRegionOptions,
  RegionPlacement,
  RegionRule,
} from './regions'
export { REGION_RULES } from './regions'

/**
 * 挂载 ActView 区域识别规则与占位输出。
 *
 * `<script>` 默认交给 `@mdit-vue/plugin-sfc` 提取;这里的 `script` 选项保留
 * 给需要独立使用区域层的场景,页面管线显式关闭它以避免重复提取。
 * 元素规则只接管大写组件标签,普通小写 HTML 仍由 HTML 序列化器处理。
 */
export function applyJsxRegions(
  md: MarkdownItAsync,
  options: RegionOptions = {},
): void {
  registerRegionRules(md, {
    script: options.script !== false,
    authorTags: options.authorTags !== false,
    fragment: options.fragment !== false,
    container: options.container !== false,
  })
  registerRegionRenderer(md)
}
