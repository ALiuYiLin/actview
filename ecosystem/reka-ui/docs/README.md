# @actview/reka-ui 文档

本目录是 `@actview/reka-ui` 的独立文档站，使用仓库内的 **`@actview/vitepress`** 与 `vitepress-actview` CLI 构建，并使用 `@actview/vitepress-plugin-demo` 运行实时 JSX 示例。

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

这些脚本会先构建 `@actview/vitepress` 的 Node 层，再进入 `docs` 目录执行 `vitepress-actview dev|build|preview .`。

## 目录结构

```text
docs/
├─ .vitepress/
│  ├─ config.ts             导航、侧边栏与 demo 插件
│  └─ theme/
│     ├─ index.ts           默认主题 + 示例组件注册
│     └─ custom.css         仅全局共享的演示基础样式
├─ guide/                   安装、与 Reka UI 的差异、可访问性
├─ components/              当前 20 个组件族的 API、行为与限制
├─ examples/
│  ├─ index.md              所有实时示例
│  └─ demo/
│     ├─ dialog/           对话提示例 + 各自 *.scoped.css
│     ├─ tabs/             标签页示例 + 各自 *.scoped.css
│     ├─ checkbox/         复选框示例 + 各自 *.scoped.css
│     └─ ...               其它组件族各自的示例目录（含批次 1、2、3 控件）
├─ public/                  静态资源
├─ env.d.ts                 Vite 客户端类型
├─ tsconfig.json            文档站 TypeScript 配置
└─ index.md                 首页
```

## 内容约定

- 只描述 `@actview/reka-ui` 当前已实现的部件与行为，不复制 Reka 上游的 Vue 示例与未实现组件。
- 示例组件使用 ActView JSX 和公开导出；当前覆盖 alert-dialog、dialog、popover、hover-card、tooltip、tabs、checkbox、radio-group、toggle-group、toolbar、collapsible、accordion、switch、toggle、progress、avatar、label、separator、aspect-ratio、visually-hidden 等子路径。
- 事件 props 使用 camelCase，例如 `onOpenChange`、`onUpdateModelValue`、`onClick`。
- 可交互示例通过 `:::demo` 引用 `examples/demo` 中的 TSX 文件。
- 示例按组件族分目录：`examples/demo/<family>/<demo>.tsx`；一个 `.tsx` 对应一个同目录同名 `*.scoped.css`。
- 单个示例的布局、状态与动画样式写在同目录 `*.scoped.css`，由 `@10coding/jsx-scoped` 隔离；`.vitepress/theme/custom.css` 只保留跨示例共享的基础展示样式。
- Reka UI 组件会把 VitePress 注入的 `scopedId` 经 `Primitive` 展开为根元素上的 `data-v-*` 属性，因此可以安全地用 scoped 选择器直接命中 `DialogContent`、`TabsTrigger`、`CheckboxRoot` 等组件根节点。
- 当前范围（0.4.0）：Dialog（Root/Trigger/Portal/Overlay/Content/Title/Description/Close）、AlertDialog（Root/Trigger/Portal/Overlay/Content/Title/Description/Action/Cancel）、Popover（Root/Trigger/Anchor/Portal/Content/Arrow/Close）、HoverCard（Root/Trigger/Portal/Content/Arrow）、Tooltip（Provider/Root/Trigger/Portal/Content/Arrow）、Tabs（Root/List/Trigger/Content/Indicator）、Checkbox（Root/Indicator/GroupRoot）、RadioGroup（Root/Item/Indicator）、ToggleGroup（Root/Item）、Toolbar（Root/Button/Link/Separator/ToggleGroup/ToggleItem）、Collapsible（Root/Trigger/Content）、Accordion（Root/Item/Header/Trigger/Content）、Switch（Root/Thumb）、Toggle、Label、AspectRatio、Avatar（Root/Image/Fallback）、Progress（Root/Indicator）、Separator、VisuallyHidden（含 VisuallyHiddenInput）。
- 文档站依赖 `@actview/reka-ui` 的公开导出，根依赖由仓库主 `package.json` 提供；`@floating-ui/dom` 是包的运行时依赖，供共享 Popper 使用。
