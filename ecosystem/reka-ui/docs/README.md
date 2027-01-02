# @actview/reka-ui 文档

本目录是 `@actview/reka-ui` 的独立文档站，使用仓库内的 **`vitepress-actview`** 与 `vitepress-actview` CLI 构建，并使用 `@actview/vitepress-plugin-demo` 运行实时 JSX 示例。

## 本地开发

在仓库根目录执行：

```bash
pnpm reka-ui:docs:dev
pnpm reka-ui:docs:build
pnpm reka-ui:docs:preview
```

也可以直接通过 workspace 过滤：

```bash
pnpm --filter @actview/reka-ui docs:dev
pnpm --filter @actview/reka-ui docs:build
pnpm --filter @actview/reka-ui docs:preview
pnpm --filter @actview/reka-ui docs:typecheck
```

这些脚本会先构建 `vitepress-actview` 的 Node 层，再进入 `docs` 目录执行 `vitepress-actview dev|build|preview .`。

## 目录结构

```text
docs/
├─ .vitepress/
│  ├─ config.ts             导航、侧边栏与 demo 插件
│  └─ theme/
│     ├─ index.ts           默认主题 + 示例组件注册
│     └─ custom.css         仅全局共享的演示基础样式
├─ guide/                   安装、与 Reka UI 的差异、可访问性
├─ components/              当前 33 个组件族的 API、行为与示例
├─ development/             仅开发环境可见：实现约定、上游差距与已知限制
├─ examples/
│  └─ demo/
│     ├─ dialog/           对话提示例 + 各自 *.scoped.css
│     ├─ tabs/             标签页示例 + 各自 *.scoped.css
│     ├─ checkbox/         复选框示例 + 各自 *.scoped.css
│     └─ ...               其它组件族各自的示例目录（含 Wave 1 与 Wave 2 控件）
├─ public/                  静态资源
├─ env.d.ts                 Vite 客户端类型
├─ tsconfig.json            文档站 TypeScript 配置
└─ index.md                 首页
```

## 内容约定

- 只描述 `@actview/reka-ui` 当前已实现的部件与行为，不复制 Reka 上游的 Vue 示例与未实现组件。
- 示例组件使用 ActView JSX 和公开导出；当前覆盖 alert-dialog、dialog、popover、hover-card、tooltip、tabs、checkbox、radio-group、toggle-group、toolbar、collapsible、accordion、switch、toggle、progress、avatar、label、separator、aspect-ratio、visually-hidden，以及 listbox、select、combobox、autocomplete、field、form、pin-input、slider、scroll-area、toast、dropdown-menu、context-menu、menubar 等子路径。
- 事件 props 使用 camelCase，例如 `onOpenChange`、`onUpdateModelValue`、`onClick`。
- 可交互示例通过 `:::demo` 引用 `examples/demo` 中的 TSX 文件。
- 示例按组件族分目录：`examples/demo/<family>/<demo>.tsx`；一个 `.tsx` 对应一个同目录同名 `*.scoped.css`。
- 实时示例直接嵌入对应组件页面，不再维护独立的示例索引页。
- 单个示例的布局、状态与动画样式写在同目录 `*.scoped.css`，由 `@10coding/jsx-scoped` 隔离；`.vitepress/theme/custom.css` 只保留跨示例共享的基础展示样式。
- 当前范围：Dialog、AlertDialog、Popover、HoverCard、Tooltip、Tabs（含 Indicator）、Checkbox（含 GroupRoot）、RadioGroup、ToggleGroup、Toolbar、Collapsible、Accordion、Switch、Toggle、Label、AspectRatio、Avatar、Progress、Separator、VisuallyHidden，以及 Listbox、Select、Combobox、Autocomplete、Field、Form、PinInput、Slider、ScrollArea、Toast、DropdownMenu、ContextMenu、Menubar。
- 文档站依赖 `@actview/reka-ui` 的公开导出，根依赖由仓库主 `package.json` 提供；`@floating-ui/dom` 是包的运行时依赖，供共享 Popper 使用。

## 开发文档

`development/` 下的页面在 frontmatter 中标记 `env: dev`，只在开发环境显示在顶部导航与侧边栏中，生产构建会自动排除。这里记录实现约定、与 Reka UI 上游的整体差距、各组件已知限制与后续方向；面向用户的 `guide/` 与 `components/` 只保留使用方式、示例与 API。新增开发文档时，在 `.vitepress/config.ts` 的开发侧边栏中登记。
