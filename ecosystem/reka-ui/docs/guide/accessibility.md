---
description: Dialog、Tabs、Checkbox 的 ARIA 语义、键盘操作与焦点管理。
---

# 可访问性

当前三个组件族都按 WAI-ARIA 对应模式实现核心键盘与焦点行为，但**无样式的视觉控件仍需要消费方提供正确的标签与可见焦点样式**。

## Dialog

### 语义

- 内容元素使用 `role="dialog"`。
- 模态模式设置 `aria-modal="true"`，并通过 `aria-labelledby` 指向 `DialogTitle`、通过 `aria-describedby` 指向 `DialogDescription`。
- 请始终提供可解析的标题与描述；关闭图标按钮应提供 `aria-label`。
- 模态打开时：页面滚动被锁定、页面 `pointer-events` 被禁用、内容分支之外的页面元素被设为 `aria-hidden="true"`。
- 关闭动画期间锁与 `aria-hidden` 保持有效，动画或退出完成后恢复；嵌套模态使用计数逐层释放。

### 键盘与焦点

| 操作 | 行为 |
| --- | --- |
| 打开时 | 自动聚焦内容中第一个可键盘聚焦的元素；没有候选时聚焦对话框容器 |
| `Tab` | 在对话框内移动焦点；在最后一个可聚焦元素处循环到第一个 |
| `Shift + Tab` | 在第一个可聚焦元素处循环到最后一个 |
| `Escape` | 关闭当前最上层 Dialog，并把焦点返回打开前的元素或触发按钮 |
| 点击遮罩 / 外部 pointerdown | 默认关闭并返回焦点；可由 `onPointerDownOutside` / `onInteractOutside` 取消 |
| 编程聚焦到外部 | 模态焦点陷阱会把焦点拉回对话框 |

### 非模态模式

`modal={false}` 时：

- 不设置 `aria-modal`，不启用焦点陷阱，也不锁定滚动或页面指针事件；
- 打开时仍会执行初始自动聚焦；
- 支持 Escape、外部 pointerdown 与关闭回调，但不提供 focusOutside 自动关闭；
- `onOpenAutoFocus` / `onCloseAutoFocus` 仍可阻止默认焦点行为。

## Tabs

### 语义

- `TabsList`：`role="tablist"`、`aria-orientation`。
- `TabsTrigger`：`role="tab"`、`aria-selected`、`aria-controls`、`data-state="active|inactive"`。
- `TabsContent`：`role="tabpanel"`、`aria-labelledby`、`tabindex="0"`。
- 选中的触发器 `tabindex="0"`，其余为 `-1`，通过 roving tabindex 让 Tab 键进入当前标签页。
- 没有选中项时，第一个未禁用触发器获得初始 tab stop。

### 键盘

| 操作 | automatic（默认） | manual |
| --- | --- | --- |
| `ArrowRight` / `ArrowLeft`（水平） | 聚焦并激活下一个/上一个标签页 | 只移动焦点 |
| `ArrowDown` / `ArrowUp`（纵向） | 聚焦并激活下一个/上一个标签页 | 只移动焦点 |
| `Home` / `End` | 聚焦并激活第一个/最后一个可用标签页 | 只移动焦点 |
| `Enter` / `Space` | 激活当前聚焦的标签页 | 激活当前聚焦的标签页 |
| `Tab` | 离开标签列表并进入面板或后续控件 | 同左 |

`dir="rtl"` 时左右方向键交换语义；`loop` 默认开启，到达边界后循环；禁用标签不参与方向键移动。`TabsIndicator` 不在当前范围内。

## Checkbox

### 语义与焦点

- 可见控件是 `role="checkbox"` 的按钮（默认 `<button>`，可以用 `asChild` 换成其他原生控件）。
- `aria-checked` 为 `"true"` / `"false"`，不确定状态为 `"mixed"`。
- 必须提供可读名称：可见文本标签、`aria-label` 或其它关联标签任选其一。
- `name` 存在时，根组件额外渲染视觉隐藏的原生 checkbox input，供表单提交使用；它设置 `aria-hidden="true"`、`tabindex="-1"`，不重复进入无障碍树。
- `disabled` 在原生按钮上使用原生 `disabled`；在 `asChild` 或普通非表单标签上使用 `aria-disabled="true"`。
- `CheckboxIndicator` 设置 `pointer-events: none`，避免吞掉根控件的点击；其 `forceMount` 可用于外部动画库。

### 键盘

| 操作 | 行为 |
| --- | --- |
| `Space` | 切换选中状态（原生按钮由浏览器触发点击） |
| `Enter` | 不会切换，组件会阻止原生按钮的默认 Enter 提交行为 |

`asChild` 的非按钮目标没有原生 Space 点击，因此组件会在 `keydown` 中补上切换逻辑，并仍阻止 Enter 激活。

## 通用建议

- 库不提供默认样式，请为 `:focus-visible`、`[aria-invalid]`、禁用状态与选中状态提供清晰可见的样式。
- 不要用 `aria-hidden` 包住当前聚焦的控件；Dialog 自己负责模态时的页面隐藏。
- 动画只改变视觉表现，不要把 `display: none` 直接加在正在退出的内容上，否则 Web Animations 检测可能观察不到退出动画。
- 关键业务流程建议在真实浏览器中验收键盘顺序、焦点恢复和嵌套浮层，而不是只依赖 DOM 快照。
