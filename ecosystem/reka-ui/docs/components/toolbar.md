---
description: ActView 原生 Toolbar：toolbar 语义、单一 roving tab stop、按钮/链接/切换组/分隔线组合与真实键盘行为。
---

# Toolbar 工具栏 {#toolbar}

Toolbar 把按钮、链接与切换按钮组组织成一条可访问的操作栏。它在组内只暴露一个 Tab stop，并用方向键在可用项之间移动焦点。

:::demo 编辑器工具栏：方向键移动，B 按钮与对齐按钮分别响应激活
demo/toolbar/basic
:::

## 特性

- Root 始终使用共享 RovingFocus 组：`role="toolbar"`、`aria-orientation`、单一 Tab stop。
- 默认水平、LTR、`loop={false}`；到达首尾时不会自动循环。
- 支持 `orientation`、`dir`、`loop`、禁用跳过、Home/End/PageUp/PageDown。
- `ToolbarButton`、`ToolbarLink`、`ToolbarToggleItem` 参与同一个 roving 组；初始 tab stop 永远是第一个可用项，不随按下状态变化。
- `ToolbarToggleGroup` 把切换组嵌入 Toolbar，并关闭自己的 roving，避免出现第二个 Tab stop。
- `ToolbarSeparator` 复用 Separator，方向自动取自 Toolbar。
- ToolbarLink 使用 Space 触发 click；Enter 保持链接原生行为。
- ToolbarToggleGroup 继承切换组的表单提交、受控值与函数 children。

## 安装与导入

```tsx
import {
  ToolbarButton,
  ToolbarLink,
  ToolbarRoot,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from '@actview/reka-ui/toolbar'
```

## 结构

```tsx
<ToolbarRoot aria-label="文本编辑器">
  <ToolbarButton>加粗</ToolbarButton>
  <ToolbarSeparator />
  <ToolbarToggleGroup type="single" defaultValue="left">
    <ToolbarToggleItem value="left">左对齐</ToolbarToggleItem>
    <ToolbarToggleItem value="center">居中</ToolbarToggleItem>
  </ToolbarToggleGroup>
</ToolbarRoot>
```

## API

### ToolbarRoot

默认渲染 `<div role="toolbar">`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 方向键轴与 `aria-orientation` |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | 水平方向键的阅读方向 |
| `loop` | `boolean` | `false` | 到达边界后是否循环 |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 根元素渲染方式 |
| `children` | `VNodeChildren` | - | 工具栏项目 |

Root 设置 `role="toolbar"`、`aria-orientation`、`data-orientation` 与 `dir`。请使用 `aria-label` / `aria-labelledby` 为工具栏命名。

### ToolbarButton

默认渲染 `<button type="button">`，是一个 roving item。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | 禁用并从 roving 导航中移除 |
| `as` / `asChild` | `string` / `boolean` | `'button'` / `false` | 渲染方式 |

禁用时设置原生 `disabled` 与 `data-disabled`；非表单 `asChild` 目标获得 `aria-disabled`。按钮的 click 由消费方处理。

### ToolbarLink

默认渲染 `<a>`，是一个 roving item。Space 在 keydown 时触发 click（并阻止滚动）；Enter 保留原生链接行为。也支持 `as` / `asChild` 与函数 children。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` / `asChild` | `string` / `boolean` | `'a'` / `false` | 渲染方式 |

### ToolbarSeparator

渲染 Separator，方向取自 Toolbar 上下文，默认作为 `role="separator"`；额外属性会传给 Separator，例如 `decorative`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 渲染方式 |

### ToolbarToggleGroup

接受 `ToggleGroupRoot` 的 props，但 `rovingFocus` 被固定为 `false`，`orientation` 与 `dir` 来自外层 Toolbar，并额外输出 `data-orientation`。它自身仍是 `role="group"`，不是 roving item。请把 `ToolbarToggleItem` 作为子项；这样每个切换按钮才会参与外层 Toolbar 的 tab stop 与方向键导航。

### ToolbarToggleItem

默认渲染 `<button type="button">`，同时读取外层 Toolbar 的 roving 上下文与 ToolbarToggleGroup 的切换状态。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `any` | **必填** | 切换组内的值 |
| `disabled` | `boolean` | `false` | 禁用本项并从 roving 中移除 |
| `as` / `asChild` | `string` / `boolean` | `'button'` / `false` | 渲染方式 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ modelValue, pressed, state, disabled }` 函数 children |

设置 `aria-pressed`、`data-state`、`data-disabled`，点击或 Enter/Space 时切换；方向键只移动焦点。因为初始 tab stop 不随按下状态变化，即使某一项默认按下，第一个可用项的 `tabindex` 仍是 `0`。

## 键盘

| 操作 | 行为 |
| --- | --- |
| `Tab` | 进入工具栏唯一的 tab stop；之后按 Tab 离开 |
| `ArrowLeft` / `ArrowRight`（horizontal） | 移动到上一个/下一个可用项 |
| `ArrowUp` / `ArrowDown`（vertical） | 移动到上一个/下一个可用项 |
| `Home` / `End` / `PageUp` / `PageDown` | 移动到第一个/最后一个可用项 |
| `Space` | 激活 ToolbarLink；原生按钮由其自身处理；ToolbarToggleItem 切换 |
| `Enter` | 激活按钮/切换项；ToolbarLink 保持原生行为 |

禁用项与 `data-disabled` 项会被方向键跳过；`loop={true}` 时首尾相连，否则在边界停止。消费方在 ToolbarLink 上先收到 `onKeyDown` 与 `onClick`，可用 `preventDefault()` 取消。

## 组合与表单

Toolbar 是跨组件族的组合入口：它导入 `Separator` 与 `ToggleGroup` 的实现。构建守卫明确允许这条依赖，因此只导入 Toolbar 也会带入这两族被复用的代码，但不会引入 Vue 或其它无关组件族。`ToolbarToggleGroup` 的 `name` / `required` / `disabled` 与 ToggleGroup 一致，隐藏的 text 输入按当前值序列化；禁用组不提交。

## 可访问性

- 为 `ToolbarRoot` 提供名称；通常用 `aria-label="文本格式"` 或关联标题。
- 每个按钮使用可见文本或 `aria-label`；ToolbarLink 保持真实链接语义。
- 工具栏中的 roving 只提供一个 Tab stop，避免 Tab 顺序被大量工具按钮淹没；方向键移动不改变工具状态。
- `ToolbarToggleGroup` 的 `role="group"` 仍应提供名称，并让每个切换项使用 `aria-pressed`。
- 分隔线默认有 separator 语义；纯装饰分隔线可传 `decorative`。

另导出 `useToolbarContext` 供自定义工具栏部件读取方向与 dir。完整的键盘与 ARIA 约定见[可访问性](/guide/accessibility)。

## 当前限制

- 工具栏始终启用 roving；没有 Reka 的溢出菜单、折叠项或独立 `rovingFocus` 开关。
- ToolbarToggleItem 依赖外层 Toolbar 与 ToolbarToggleGroup 上下文，不能脱离 Toolbar 单独使用。
- Toolbar 的 Tab stop 永远选择第一个可用项，不按按下状态或最近焦点预选。
