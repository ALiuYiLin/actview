---
description: ActView 原生 Slider：单/多 thumb、键盘、指针拖动、步进与隐藏表单输入。
---

# Slider 滑块 {#slider}

Slider 提供一个或多个可拖动滑块，支持键盘、指针、RTL、垂直方向与最小间距。

:::demo 受控 Slider：拖动或使用方向键调整数值
demo/slider/basic
:::

## 特性

- 单值/多值 thumb；`modelValue`、`value`、`defaultValue`、`onUpdateModelValue` 与交互结束时的 `onValueCommit`。
- `min`、`max`、`step`、`stepMultiplier`、`minStepsBetweenThumbs`、`orientation`、`dir`、`inverted`、`disabled`、`thumbAlignment`（`contain` / `overflow`）。
- 键盘：Home/End、方向键、PageUp/PageDown、Shift+方向键（按 `stepMultiplier`，默认 10）。
- 指针：按下、拖动、抬起、指针捕获与取消；多 thumb 选择最近 thumb；拖动期间边界变化会重新 clamp。
- ARIA：thumb 输出 `role="slider"`、`aria-valuemin/max/now/valuetext`、`aria-orientation`、`aria-disabled`；多 thumb 自动标签（Minimum/Maximum 或 Value i of n）。
- 提供 `name` 时按 `name[index]` 渲染视觉隐藏的数字输入。

## 安装与导入

```tsx
import {
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from '@actview/reka-ui/slider'
```

## 结构

```tsx
<SliderRoot defaultValue={[40]} min={0} max={100} step={5}>
  <SliderTrack>
    <SliderRange />
    <SliderThumb aria-label="Volume" />
  </SliderTrack>
</SliderRoot>
```

## API 摘要

- `SliderRoot`：值、范围、方向、禁用、`getValueText`、`name`、`required`。
- `SliderTrack` / `SliderRange`：视觉轨道与选区（`data-orientation`、`data-disabled`）。
- `SliderThumb`：`role="slider"`，支持 `aria-label` / `aria-labelledby` / `aria-valuetext` 覆盖；消费方需提供宽度/高度与定位样式。

## 限制

- 未实现 `ConfigProvider` 全局方向继承。
- 多 thumb 自动标签使用上游英文默认文案（Minimum/Maximum、Value i of n）；请按需传 `aria-label` / `getValueText`。
- `contain` 对齐依赖 thumb 的实际尺寸（ResizeObserver/客户端尺寸）；无布局环境偏移为 0，不影响值换算。
