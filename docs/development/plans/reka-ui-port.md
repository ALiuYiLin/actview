---
env: dev
description: ActView 生态 Reka UI 移植方案与阶段规划（开发文档）。
---

# ActView 生态：Reka UI 移植方案

> 目标：把 Reka UI 以 ActView 原生组件的形式放进 `ecosystem`，而不是复制一个 Vue 仓库。  
> 基线：Reka UI `2.13.2-2-g865980f71`（核心源码提交 `865980f71`，2026-12-31）；目标仓库当前分支 `feat/reka-ui` 的 `4eba21f`。

## 1. 结论

1. **采用原生移植，不做 Vue 兼容层。** 兼容层要么携带 Vue 运行时，要么重写一套 Vue 运行时；两种做法都会引入第二套响应式和组件模型，与“控制体积”的目标冲突。
2. **先移植平台能力，再移植组件族。** 焦点作用域、浮层堆叠、外部点击、动画卸载、受控状态、Element/VNode 组合这些公共能力只实现一次。不要先把 586 个 Vue 文件批量改成 TSX。
3. **只交付常用核心族。** 首发不包含日期/时间/日历、颜色、Carousel、Tree 等专业族；它们按真实需求逐个启用，重依赖也留在可选包中。
4. **一个包，按组件族提供入口。** 建议目录 `ecosystem/reka-ui`，包名 `@actview/reka-ui`，导出根入口和各组件族子路径。不要拆成 60 多个 npm 包。
5. **体积是发布门槛，不是收尾优化。** 无 Vue 依赖、按族树摇、只发布构建产物、每个入口有体积预算，四项都进入 CI。达到预算不能以删除键盘操作、焦点管理或 ARIA 为代价。

## 2. 基线盘点

### 2.1 目标仓库

- `ecosystem` 已有 router、store、vitepress、vitepress-plugins，均是 ActView 原生实现，不是 Vue 适配层。
- 当前 `feat/reka-ui` 还没有移植代码。本地 `dev` 已前移到 `566682f`，其中 `@actview/lucide` 给出了生态包的较完整先例：独立目录、独立构建、深导入、独立文档、根仓库接线。
- **实施前先基于最新 `dev` 建工作分支。** 当前工作分支早于 Lucide 迁移，直接在其上开工会漏掉现成的构建和文档约定。
- 包需要在根 `scripts/gulpfile.mjs`、`tsconfig.base.json`、根 `tsconfig.json`、`tsconfig.test.json`、`vitest.config.ts` 中接线；文档和演示不进入发布包。

### 2.2 Reka UI 的真实工作量

以下是 `packages/core/src` 的生产源码（排除 Story、测试、快照）统计，不包含文档、插件、Vapor 和测试：

| 指标 | 结果 |
|---|---:|
| 公开 `export *` 组件族 | 67 个，另有 Primitive、Slot 等直接导出 |
| Vue 单文件组件 | 586 个，约 45,201 行 |
| TypeScript 文件 | 253 个，约 24,069 行 |
| 直接引用 `vue` 的生产文件 | 411 个、559 条 import |
| `asChild` | 295 处 |
| `defineProps` / `defineEmits` | 544 / 169 处 |
| `<slot` / `defineSlots` | 493 / 121 处 |
| `useForwardExpose` | 266 个文件、529 处 |
| `@vueuse/core` / `@vueuse/shared` | 114 / 29 条 import；core 涉及 54 个目录 |
| `useVModel` | 61 处 |
| `@internationalized/date` | 88 条 import，集中在 12 个日期/时间族及共享日期工具 |
| `@tanstack/vue-virtual` | 7 条 import，涉及 Combobox、Listbox、ScrollArea、Tree |
| 上游核心测试 | 272 个测试文件，约 71,725 行 |

结论：难点不是 JSX 语法转换，而是把 Vue 的插槽、attrs 透传、组件 expose、受控状态、VueUse 副作用和 `@floating-ui/vue` 逐一换成 ActView 语义。**不能把“删掉 docs/tests”当成主要减重手段。**

### 2.3 ActView 已提供与缺失的能力

已具备：

- JSX、响应式、`computed` / `watch`、生命周期、`createContext` / `useContext`；
- `Teleport`、`Transition`（含 JS 钩子）、`TransitionGroup`、SSR 和水合；
- 元素 ref、组件 ref、`useId`。

与 Reka 直接相关、必须在移植层解决的差异：

- ActView 只有 `children` 和函数 children，没有具名插槽；Reka 的 scoped slots 要改为函数 children 或显式 render props。
- ActView 没有独立 emit，组件事件是普通回调 props：`onOpenChange`、`onUpdateXxx` 等。
- ActView 的自动属性透传只覆盖 `class`、`style`、`data-v-*`（默认白名单），不等同于 Vue attrs fallthrough。自定义组件需要显式转发属性。
- 组件 ref 指向 ActView 实例，不是 Reka 通过 `expose` 暴露的 DOM/方法对象。不要对外承诺相同的 ref 形状。
- ActView 没有 Vue 式 `v-model` 和组件级 `inheritAttrs` 开关，移植层不能假设这些能力存在。

## 3. 范围：哪些移植，哪些不移植

### 3.1 第一批必须打牢的底座

内部实现：Primitive/Slot、Presence（动画结束才卸载）、Portal（基于 Teleport）、DismissableLayer（外部点击、Escape、嵌套层）、FocusScope（焦点陷阱与恢复）、RovingFocus、Collection、Popper/定位、方向与标签配置、可控状态和属性转发适配器。

对外保留的必要基础件：`ConfigProvider`、`FocusScope`、`RovingFocus`、`Presence`、`Viewport`、`VisuallyHidden`。

这些底座不单独形成“业务组件”，但它们决定后面的组件是否能正确工作。**Dialog 等组件只是底座的验收载体。**

### 3.2 Wave 1：核心控件（19 族）

Accordion、AlertDialog、AspectRatio、Avatar、Checkbox、Collapsible、Dialog、HoverCard、Label、Popover、Progress、RadioGroup、Separator、Switch、Tabs、Toggle、ToggleGroup、Toolbar、Tooltip。

目的：形成一套可用的基础控件，同时验证平台底座。AlertDialog、HoverCard、Popover、Tooltip 都应复用同一套浮层与焦点能力，不复制实现。

### 3.3 Wave 2：高频复杂控件（13 族）

Autocomplete、Combobox、ContextMenu、DropdownMenu、Field、Form、Listbox、Menubar、PinInput、ScrollArea、Select、Slider、Toast。

规则：

- 菜单族共享同一套 Menu 状态机，不在 DropdownMenu、ContextMenu、Menubar 之间复制逻辑。
- ScrollArea 的首版不包含虚拟滚动；Combobox、Select 不提供虚拟化选项。虚拟化不是必须能力，等有真实大数据需求再引入。
- `Field` / `Form` 只实现 ActView 可表达的校验与提交语义，不复制 Vue 专属集成。
- 进入 Wave 2 前，Wave 1 必须已经稳定；不要把两波混在一个大 PR 中。

### 3.4 不进入默认首发的专业族（30 族）

| 类别 | 组件族 | 原因 |
|---|---|---|
| 日期/时间/日历（12） | Calendar、RangeCalendar、DateField、DatePicker、DateRangeField、DateRangePicker、MonthPicker、MonthRangePicker、TimeField、TimeRangeField、YearPicker、YearRangePicker | 依赖 `@internationalized/date`，状态、格式化和键盘交互复杂，体积大 |
| 颜色（5） | ColorArea、ColorField、ColorSlider、ColorSwatch、ColorSwatchPicker | 颜色空间、转换和拖拽逻辑相对独立，使用面较窄 |
| 其他复合族（13） | Carousel、Drawer、Editable、NavigationMenu、NumberField、Pagination、Rating、SliderArea、Splitter、Stepper、TagGroup、TagsInput、Tree | 可独立交付，部分依赖虚拟滚动或更复杂的布局；NumberField 会额外带入国际化数字解析依赖 |

处理方式：

- 默认包不包含这些代码，也不安装它们依赖的库。
- 需要时按族逐个立项；日期/时间、颜色优先考虑独立可选包，避免 `@internationalized/date` 等依赖进入所有用户的安装体积。
- 不因为“上游有”就移植。`agent`、`useAgentRegistration`、Nuxt 模块、resolver、namespaced 入口、Vapor、CJS 构建、Histoire、上游文档和更新日志都不进入本库。

### 3.5 保留，不可为了体积删掉

MIT 许可证与版权声明、键盘操作、ARIA、焦点恢复、受控/非受控语义、动画卸载、SSR 安全、必要的测试。体积压力大时，删减组件范围和可选功能，不删这些正确性能力。

## 4. 架构与 API

### 4.1 内部结构

```text
ecosystem/reka-ui/
  src/
    internal/           # 公共适配层，不对外导出
      primitives/       # Slot、Presence、FocusScope、DismissableLayer 等
      shared/           # 受控状态、属性合并、DOM 查询、方向/文案
    Accordion/          # 与上游同名的组件族，便于逐族对照
    Dialog/
    ...
    index.ts            # 只聚合稳定公开导出
  test/                 # 单元、交互、浏览器验证；不发布
  build/index.mjs
  package.json
```

组件族目录沿用上游名字，内部实现改成 TSX 函数组件。所有组件在构建期预编译，运行时只依赖 `actview` 和 `@actview/jsx`；不引入 SFC 编译器或 Vue 运行时。

共享能力只放在 `internal`，不得让一个组件族深导入另一个组件族的私有文件。只有明确的公共依赖关系，例如浮动定位或菜单状态机，才能形成共享模块。

### 4.2 API 映射规则

| Reka/Vue 习惯 | ActView 对外约定 |
|---|---|
| 默认插槽、scoped slot | 普通 `children`；需要作用域数据时用函数 children |
| 具名插槽 | 显式类型化 render props，例如 `renderHeader`、`renderItem` |
| emit、`update:xxx` | 回调 props，沿用 ActView 的 `onXxx` 命名；受控值仍保留 `modelValue` / `defaultValue` 一类语义 |
| `asChild` | 保留给“单个原生元素”的属性合并；自定义组件通过函数 children 显式接收属性，不假装支持 Vue attrs fallthrough |
| 组件 expose / 模板 ref | 不承诺 Reka 的实例形状；需要 DOM 的地方由 render prop 交回 ref，内部组件通过 Context 共享元素 |
| provide / inject | `createContext` / `useContext`，默认值和传递值保持响应式契约 |
| VueUse composable | 在 `internal/shared` 实现用到的少量原生能力，不整套复制 VueUse |
| `@floating-ui/vue` | 使用框架无关的定位库，并自行绑定 ActView 响应式更新和清理 |
| `@tanstack/vue-virtual` | 首版删除虚拟化选项，不引入 Vue 版虚拟列表 |

几个容易踩坑的语义要固定下来：

- **受控状态只有一个实现。** 先实现 `useControllableValue` 一类内部 hook，明确受控、非受控、父组件拒绝更新时回滚、回调只发一次。不要在 61 处分别翻译 `useVModel`。
- **Props 是响应式读取的。** setup 只执行一次；组件 setup（自动编译函数或手动 `defineComponent` 的内联 setup）顶层 `const { ... } = props` 会被编译器转换为响应式绑定，其余场景（如普通 reactive/store 对象解构）仍需用计算属性或在 render 中读取。
- **`asChild` 的范围要收窄。** 在 P1 用公开 VNode 能力实现属性和原生事件合并，只承诺单个原生元素。跨自定义组件的可靠组合走 render prop。若必须修改 ActView 运行时才能实现，先作为独立运行时改动评审，不把私有内部字段散落到每个组件。
- **不承诺 drop-in 替换。** Reka 的 Vue 模板写法迁到 ActView JSX 本来就需要改调用代码；对外给出一族一份的 API 对照和差异说明，比维持表面同名更有用。

### 4.3 依赖策略

- `actview`、`@actview/jsx` 作为 peer，不打包进本库；版本范围与现有生态包一致。
- 默认运行时只允许必要的框架无关依赖：定位用 `@floating-ui/dom`；无障碍辅助库若不能安全用原生实现替代，只保留极小且框架无关的包。每个直接依赖都要有用途说明。
- 禁止进入依赖图和构建产物的有：`vue`、`@vue/*`、`@vueuse/*`、`@floating-ui/vue`、`@tanstack/vue-virtual`、Nuxt 包、SFC 编译器。
- 首版不引入 `@internationalized/date`、`@internationalized/number`、`@tanstack/virtual-core`。它们只在对应可选组件族立项后进入该可选包。
- `defu`、`ohash` 这类小工具若只用到极少逻辑，用库内实现；不要为了两个辅助函数增加外部依赖。

## 5. 包与构建

- **包名**：`@actview/reka-ui`，目录 `ecosystem/reka-ui`。若未来要把它定位为 ActView 官方 UI 品牌并更名 `@actview/ui`，必须在首次发布前决定，不能同时维护两套包名。
- **导出**：根入口 `@actview/reka-ui` 加组件族子路径，例如 `@actview/reka-ui/dialog`、`@actview/reka-ui/accordion`。根入口也必须可树摇，但文档引导按需从子路径导入。
- **格式**：仅 ESM，JS 和 `.d.ts` 分开产出；不做 CJS、UMD、Vapor 入口。
- **构建方式**：参考 Lucide 的 `preserveModules` 方案，把各组件族和必要模块作为入口输出，保证深导入存在且共享代码不被复制。不要给每个族单独打成互不共享适配层的整包。
- **外部化**：`actview`、`@actview/*` 和第三方运行时依赖不打包；组件代码不携带 ActView 运行时。
- **发布范围**：`files` 只包含 `dist`、`README.md`、`LICENSE`；不发布 `src`、测试、文档、演示、截图、字体、图片、sourcemap。没有样式文件，这是无样式（headless）库。
- **元数据**：`sideEffects: false`，只声明真实用到的导出和依赖。`exports` 的 `types` 条件必须存在。
- **接线**：构建脚本接入根 Gulp 顺序；类型别名、测试 include、tsconfig 和未来的文档导航按现有生态包方式接入。Lucide 迁移所在的 `dev` 是直接参照。

## 6. 体积控制与验收

### 6.1 结构门槛

1. 发布包、消费端产物和类型产物中都不能出现 Vue 生态依赖。
2. 导入任一组件族时，打包结果不能带入其他组件族；从根入口只导入一个组件时同样成立。用自动化的导入图/产物检查守住，不能只看源码感觉。
3. 日期、颜色、虚拟化等重依赖只存在于可选包；默认包不安装、不引用。
4. 发布前检查打包文件清单。出现源码、文档、演示、图片或非预期依赖时直接失败。
5. 删除组件必须同步删除导出、入口、依赖和文档，不能留下孤立模块。

### 6.2 数值门槛

Reka 上游已有自己的 `size-limit` 门槛，可作量级参照：AspectRatio 5 KB、Dialog 25 KB、Popover 24 KB、Tooltip 21 KB、Select 32 KB、Combobox 40 KB、完整入口 198 KB。这些是上游压缩口径与完整入口的数据，**不能直接当作 ActView 的 gzip 成绩**。

P1 结束前固定测量口径：构建一个只含 ActView 的最小应用作基线，然后把导入相应组件族后的增量计入；包含第三方运行时依赖，排除已在基线中的 ActView 运行时；统一压缩工具和级别。建议从以下初始上限开始：

| 消费端增量（gzip） | 初始上限 |
|---|---:|
| 单个简单组件族（如 AspectRatio、Label、Separator、VisuallyHidden） | 8 KB |
| Dialog 的 Root/Trigger/Portal/Overlay/Content 组合 | 30 KB |
| Popover 或 Tooltip 的基本组合 | 28 KB |
| Select 的基本组合 | 38 KB |
| Combobox 的基本组合 | 48 KB |

调整预算必须在 PR 中给出基线和实测值；不能静默放宽。每一波还要单独锁定一个整入口值，后续波次不得让前一波的深导入变大。上表是初始控制线，不是已经取得的体积结果。

## 7. 验证与文档

### 7.1 测试要求

上游 272 个测试是行为参考，不要机械地全部翻译。每个已答应支持的组件族至少覆盖：

- 键盘导航、焦点顺序、ARIA 角色/状态、打开关闭后的焦点恢复；
- 受控与非受控、初始值、父组件拒绝更新、`disabled` 动态变化；
- 浮层的翻转/碰撞定位、外部点击、Escape、嵌套层、滚动锁定和解锁；
- Presence 的进入/离开、动画取消、快速重复开关；
- `asChild` 单原生元素的属性/事件合并，以及 render prop 路径；
- 基础 SSR 输出与必要的 ID 稳定性；不能完整支持 SSR 的能力要明确说明；
- 组件卸载后的监听器、计时器、观察器和全局副作用清理。

单元测试在项目现有 Vitest 环境中运行；happy-dom 不足以证明焦点顺序、真实指针事件、定位和动画，因此关键交互必须增加真实浏览器测试。浏览器测试和辅助工具只作为开发依赖，不进入发布包。

### 7.2 清单驱动

每个进入范围的组件族维护一条移植记录：上游源文件、公开部件和 props、ActView 差异、已完成测试、是否导出、体积、状态。它是更新上游、生成支持列表和检查文档覆盖率的单一依据，避免出现“源码移植了但入口没导出”或“文档支持了但测试没覆盖”。

### 7.3 文档

- 先写 README：安装、peer 依赖、最小示例、按需导入、受控写法、与 Reka 的 API 差异。
- 功能稳定后再建独立文档站或接入根文档站；演示可以放 `playground` 或独立 docs，不发布到 npm。
- 不整站复制 Reka 文档中的 Vue 模板示例。只写已经通过验收的组件，未支持的族明确不出现在“支持列表”中。

## 8. 分阶段执行

下面的工期是“一名熟悉 ActView 与 Reka 的工程师、不含独立文档站”的粗估，用于排优先级，不是交付承诺。不要按文件数线性外推。

| 阶段 | 内容 | 粗估 | 出口条件 |
|---|---|---:|---|
| P0 | 基于最新 `dev` 建分支；固定上游提交；建范围清单、包骨架、允许清单/禁用依赖检查 | 2–3 人日 | 空包可以构建、打包，发布内容检查和依赖检查可失败拦截 |
| P1 | 做内部适配层，先打通 Dialog、Tabs、Checkbox 的垂直切片 | 2–4 周 | 见下方门槛；API 约定和体积口径冻结 |
| P2 | 完成 Wave 1 的 19 族并发布核心版 | 3–5 周 | 每族有交互测试、浏览器验收、体积预算；根入口树摇成立 |
| P3 | 完成 Wave 2 的 13 族并形成 v1 | 5–8 周 | 菜单/选择/表单共享底座稳定；不引入虚拟化和重依赖 |
| P4 | 按需求逐族评估 30 个专业族 | 单独评估 | 只以可选包或独立交付形式进入 |

合计约 2.5–4.5 个月到 v1，这是很粗的量级。若 P1 发现 `asChild` 原生元素合并、焦点/外部点击、浮层定位、Presence 动画卸载或受控状态任一无法在 ActView 上稳定通过浏览器测试，**停下来调整公共 API 或补最小运行时能力，不要继续批量移植组件。**

## 9. 主要风险与处理

| 风险 | 处理 |
|---|---|
| 把 Vue 组件直接翻译成 TSX，表面上能编译，交互和受控状态却不对 | 先做共享适配层和垂直切片，以浏览器行为验收；不按文件数追进度 |
| `asChild`、attrs、组件 ref 与 Vue 不等价 | 收窄承诺：原生元素 `asChild`，复杂组合用 render props；不承诺 Reka 实例形状 |
| 为兼容引入 VueUse、Vue 定位或虚拟化库 | 列禁止依赖，构建产物和消费端导入图自动检查 |
| 为减体积删掉无障碍或边界行为 | 将键盘、ARIA、焦点、受控语义列为不可删项；减范围而不是减正确性 |
| 一次性移植太多族导致长期不可合并 | 一族一个小 PR，先底座、后 Wave 1、再 Wave 2；清单驱动进度 |
| 上游持续变化，自动同步会引入大量 Vue 绑定改动 | 固定基线，按族对照上游提交和测试；记录差异，不做自动 merge |

## 10. 建议的开工顺序

1. 先确认采用 `@actview/reka-ui` 命名，以及“默认包不包含日期/颜色/虚拟化”的范围决定。
2. 基于最新 `dev` 建分支，完成 P0 的包骨架和发布检查。
3. 只实现 P1 的公共底座和 Dialog、Tabs、Checkbox 三个验收族；不要先把整个 Reka 源码拷进仓库。
4. 用浏览器测试和一次真实消费端打包证明可行后，再按 Wave 1 清单逐族推进。
