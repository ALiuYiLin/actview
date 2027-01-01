---
description: ActView 原生 ScrollArea：自定义滚动条、Viewport、Thumb 拖动、Corner 与无虚拟滚动实现。
---

# ScrollArea 滚动区域 {#scroll-area}

ScrollArea 为内容提供跨浏览器的自定义滚动条，保留原生滚动、键盘与触摸行为。

:::demo ScrollArea：滚轮或拖动右侧滚动条浏览列表
demo/scroll-area/basic
:::

## 特性

- `ScrollAreaRoot` / `ScrollAreaViewport` / `ScrollAreaScrollbar` / `ScrollAreaThumb` / `ScrollAreaCorner`。
- 垂直/水平滚动条、RTL 方向、`type`（`hover` 默认、`always`、`auto`、`scroll`、`glimpse`）与 `forceMount`。
- `scrollHideDelay` 延迟隐藏；悬停保持、滚动状态机与自动挂载策略。
- Thumb 拖动、点击轨道跳转、RTL 公式、滚动同步与 momentum 更新；CSS 变量 `--reka-scroll-area-corner-width/height` 与 `--reka-scroll-thumb-*`。
- Viewport 保留原生 wheel/键盘滚动，默认 `tabindex=0`（可覆盖或移除）。
- 同时存在横竖滚动条且尺寸非零时渲染 `ScrollAreaCorner`。
- `ScrollAreaScrollbarGlimpse` 与相关 hooks（`useScrollAreaRootContext` 等）一并导出。

## 安装与导入

```tsx
import {
  ScrollAreaCorner,
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '@actview/reka-ui/scroll-area'
```

## 结构

```tsx
<ScrollAreaRoot type="always" style={{ width: '240px', height: '160px' }}>
  <ScrollAreaViewport style={{ width: '100%', height: '100%' }}>
    <div style={{ width: '600px', height: '600px' }}>Content</div>
  </ScrollAreaViewport>
  <ScrollAreaScrollbar orientation="vertical">
    <ScrollAreaThumb />
  </ScrollAreaScrollbar>
</ScrollAreaRoot>
```

## 限制

- **不包含虚拟滚动**（上游 `ScrollAreaVirtualizer` 未移植）。大数据请使用分页或等待后续方案。
- 没有 `disabled` prop（上游也没有）；请通过样式或阻止交互处理。
- 依赖 ResizeObserver/布局测量；在无 ResizeObserver 或尺寸为 0 的环境中不会自动重测内容变化，滚动同步与挂载仍安全。
- 未提供 `ConfigProvider` 全局 `dir` 继承；root 实例不承诺 expose `scrollTop` 等方法，请通过 Viewport 元素读取。
- 同方向多个 Scrollbar 启用标志为布尔语义，不做引用计数。
