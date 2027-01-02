// Markdown 页面核心结果 → ActView 页面 TSX。
//
// 静态页面保留简单的函数组件;页面含 `<script>` 或作者显式写的 JSX 区域时,
// 生成显式 defineComponent(setup → render),让 import/组件声明/响应式状态
// 与 render 中的组件、表达式共享作用域。Vite 负责把生成的 TSX 交给 ActView
// 编译器处理。

import type { MarkdownPageResult } from './markdown/page'
import { createActviewPageModule } from './markdown/buildActviewPageModule'
import type { PageCompiler, PageCompilerResult } from './pageCompiler'

export function markdownToActview(
  page: MarkdownPageResult,
): PageCompilerResult {
  return { code: createActviewPageModule(page).code }
}

export function createMarkdownToActviewPageCompiler(): PageCompiler {
  return markdownToActview
}
