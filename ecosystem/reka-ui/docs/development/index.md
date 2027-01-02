---
env: dev
description: ActView Reka UI 开发文档：文档站命令、目录结构、测试与实现约定。
---

# ActView Reka UI 开发文档

本目录面向 `@actview/reka-ui` 与文档站维护者。这里记录组件实现约定、上游差距与已知限制；所有页面的 frontmatter 都带有 `env: dev`，只在开发环境可见，生产构建会自动排除，顶部导航也只在开发环境显示“开发”入口。

## 文档导航

- [已知限制与后续事项](./limitations)：整体差距、各组件限制与后续方向
- [与 Reka UI 的差异](/guide/differences)：面向使用者的 API 差异
- [可访问性](/guide/accessibility)：面向使用者的键盘与焦点约定

## 文档站开发

在仓库根目录执行：

```bash
pnpm install
pnpm reka-ui:docs:dev
```

构建、预览和类型检查：

```bash
pnpm reka-ui:docs:build
pnpm reka-ui:docs:preview
pnpm --filter @actview/reka-ui docs:typecheck
```

这些脚本会先构建 `vitepress-actview` 的 Node 层，再在 `docs` 目录执行 `vitepress-actview dev|build|preview .`。

开发环境下，顶部导航和侧边栏会出现“开发”分组；生产构建不会生成这些页面。新增开发文档时，请在 frontmatter 中写入 `env: dev`，并在 `.vitepress/config.ts` 的开发侧边栏中登记。

## 目录结构

```text
docs/
├─ .vitepress/          导航、侧边栏与 demo 插件
├─ guide/               安装、与 Reka UI 的差异、可访问性
├─ components/          组件族的 API、行为与示例
├─ development/         仅供开发环境查看的实现说明与限制
├─ examples/demo/       :::demo 引用的 TSX 与 *.scoped.css
├─ public/              静态资源
└─ index.md             首页
```

## 测试

```bash
pnpm --filter @actview/reka-ui build
pnpm --filter @actview/reka-ui check
pnpm exec vitest run ecosystem/reka-ui/test
pnpm test:reka:browser
```

浏览器测试默认使用本机 Chrome；没有 Chrome 时可通过 `PW_CHANNEL=chromium` 指定 Playwright 渠道。

## 实现约定

- 包的运行时依赖只有 `@floating-ui/dom`，用于 Popover、HoverCard、Tooltip、Select、Combobox、菜单与 ToastPositioner 的定位；不依赖 Vue、VueUse 或 Vue 生态包。`actview` 与 `@actview/jsx` 是 peer 依赖。
- 根入口经过树摇后只包含实际使用的组件族；Toolbar 会带上其复用的 Separator 与 ToggleGroup 实现，Combobox 会带上 Listbox，Autocomplete 会带上 Combobox 与 Listbox，Field 会带上 Form 与 Label，PinInput 与 Toast 会带上 VisuallyHidden。需要明确依赖边界时使用组件族子路径。
- 文档站依赖 `@actview/reka-ui` 的公开导出，根依赖由仓库主 `package.json` 提供。
- 实时示例通过 `:::demo` 引用 `examples/demo` 中的 TSX 文件；示例按组件族分目录，一个 `.tsx` 对应一个同目录同名 `*.scoped.css`。
- 单个示例的布局、状态与动画样式写在同目录 `*.scoped.css`，由 `@10coding/jsx-scoped` 隔离；`.vitepress/theme/custom.css` 只保留跨示例共享的基础展示样式。
- 组件会把 VitePress 注入的 `scopedId` 经 `Primitive` 展开为根元素上的 `data-v-*` 属性，因此可以直接用 scoped 选择器命中 `DialogContent`、`TabsTrigger`、`CheckboxRoot` 等组件根节点。
- 事件 props 使用 camelCase，例如 `onOpenChange`、`onUpdateModelValue`、`onClick`。
