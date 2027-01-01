---
description: 实时调整 Lucide 图标的尺寸、描边宽度与颜色。
---

# 图标实验室 {#examples}

下面的示例会真实渲染一组 Lucide 图标。拖动尺寸与描边滑块，或选择颜色，所有图标都会通过 ActView 的响应式 props 实时更新。

:::demo 调整尺寸、描边与颜色，观察图标 props 的响应式更新
demo/icon-playground
:::

## 示例要点

- 图标通过 `@actview/lucide/icons/*` 深导入，不加载整个图标入口；
- `size` / `strokeWidth` / `color` 是普通 ref，读取它们的 render 会自动追踪依赖；
- 受控输入使用 `value` 与 `onChange`，把用户输入写回 ref；
- 图标组件是预编译的 `defineComponent`，示例页面本身仍由 ActView 编译器转换。

## 在项目中使用

```tsx
import { ref } from 'actview'
import Camera from '@actview/lucide/icons/camera'
import Heart from '@actview/lucide/icons/heart'

export function Like() {
  const active = ref(false)

  return (
    <button onClick={() => (active.value = !active.value)}>
      <Heart color={active.value ? 'crimson' : 'currentColor'} />
      {active.value ? '已喜欢' : '喜欢'}
    </button>
  )
}
```

更多 props 说明见[安装与使用](/guide/)，Provider 用法见[Provider 与上下文](/guide/provider)。
