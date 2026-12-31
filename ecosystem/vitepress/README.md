# @actview/vitepress（基础 Markdown 阶段）

本目录当前只验证 Markdown → HTML 的 Node 渲染层。完整的 VitePress 客户端、
主题、路由和 Markdown 页面组件编译尚未接入。

## 已接入

- markdown-it 基础语法、表格、链接、强调和删除线
- `::: tip` / `info` / `warning` / `danger` / `details` 容器
- GitHub alerts（`> [!WARNING]`）
- Shiki 围栏代码高亮（例如 ```` ```ts ````）
- 代码块外层包装、语言标签和复制按钮占位
- 标题锚点、attrs、emoji、CJK 友好强调等上游 Markdown 选项

Markdown 只输出 HTML 字符串；当前不会生成 ActView 组件模块，也不会执行
Markdown 中的 ActView 响应式内容。

## 使用入口

```ts
import { renderMarkdownToHtml } from '@actview/vitepress/markdown'

const html = await renderMarkdownToHtml('::: tip\\n提示\\n:::')
```

需要复用渲染器、设置 `srcDir` 或传入 markdown-it env 时，使用
`createMarkdownRenderer(srcDir, options)`，再调用 `md.renderAsync(source, env)`。

## 验证

```bash
pnpm --filter @actview/vitepress test:markdown
```
