---
description: class 与 style 绑定：字符串、数组、对象形态，以及 CSS 变量与样式对象类型。
---

# 类与样式绑定 {#class-and-style}

`class` 和 `style` 是普通 JSX props。ActView 没有 `:class` / `:style` 指令，但 `class` 支持字符串、数组和对象，`style` 支持字符串和对象，可以直接利用响应式表达式生成。

## 绑定 `class`

`class` 与 `className` 等价，底层都会按同一套规则归一化为字符串：

- 字符串原样使用；
- 数组递归展平，并忽略其中的空值；
- 对象中值为 truthy 的键会被拼接进类名；
- `null`、`undefined`、`false`、`true` 和数字会被忽略，类名请使用字符串、数组或对象。

```tsx
import { ref } from 'actview'

export function StatusBadge() {
  const status = ref<'success' | 'error'>('success')
  const isDark = ref(false)

  return (
    <div>
      <span
        class={['badge', `badge-${status.value}`, { dark: isDark.value }]}
      >
        状态
      </span>
      <button onClick={() => (isDark.value = !isDark.value)}>
        切换主题
      </button>
    </div>
  )
}
```

静态类名可以直接写字符串：

```tsx
<div class="card">卡片</div>
<div className="card">卡片</div>
```

::: tip 复杂拼接优先用数组/对象
字符串模板适合少量条件；条件较多时，数组和对象比手动拼接字符串更清晰，也能避免多余空格。`class` 的数组和对象最终都会经过 `normalizeClass` 归一化。
:::

## 绑定 `style`

`style` 支持两种形态：

```tsx
// 字符串
<div style="color: red; font-size: 14px">文本</div>
```

对象形态使用 camelCase 属性名，值可以是字符串、数字或 `undefined`：

```tsx
import { ref } from 'actview'

export function ThemedBox() {
  const active = ref(false)

  return (
    <div
      style={{
        '--accent': '#3ecf8e',
        backgroundColor: active.value ? '#3ecf8e' : '#e2e8f0',
        color: active.value ? '#0b1220' : '#334155',
        padding: '8px 12px',
        fontWeight: active.value ? 600 : 400,
        transition: 'background-color 0.2s',
      }}
      onClick={() => (active.value = !active.value)}
    >
      点击切换主题
    </div>
  )
}
```

以下几点与样式对象有关：

- 标准 CSS 属性使用 camelCase（如 `backgroundColor`、`fontSize`）；
- 数字值在多数布局属性上会自动补 `px`（如 `padding: 8`），`fontWeight`、`lineHeight`、`opacity`、`zIndex` 等无单位属性则保留数字；
- CSS 变量使用带 `--` 的字符串键（如 `'--accent'`），会通过 `style.setProperty` 设置；
- 值为 `undefined` 的键不会输出，可用于按条件省略样式。

`style` 对象形态的 TypeScript 类型是 `Record<string, string | number | undefined>`。在对象字面量中直接写 CSS 变量键即可，无需类型断言；如果要把对象提取为变量，可以显式标注，便于在多个元素间复用静态样式：

```tsx
const baseStyle: Record<string, string | number | undefined> = {
  '--accent': '#3ecf8e',
  padding: 12,
}

export function Panel() {
  return <div style={baseStyle}>面板</div>
}
```

::: warning 样式对象也要遵守响应式规则
对象字面量在 JSX 中会在每次渲染时重新创建，因此读取 `active.value` 的样式会随状态更新。如果把对象提取到 setup 中只创建一次，后来 `ref` 变化不会重新构造该对象；这类动态样式应继续写在 JSX 中，或用 `computed` 派生后读取 `.value`。
:::

## 组合示例

上面的 `ThemedBox` 已经同时组合了响应式 `style` 对象与点击切换。下面再给出一个类名与样式同时随状态变化的按钮示例：

```tsx
import { ref } from 'actview'

export function Switch() {
  const on = ref(false)

  return (
    <button
      class={['switch', on.value ? 'switch-on' : 'switch-off']}
      style={{
        background: on.value ? '#3ecf8e' : '#e2e8f0',
        color: on.value ? '#0b1220' : '#334155',
        border: 'none',
        borderRadius: '999px',
        padding: '8px 16px',
        transition: 'background 0.2s',
      }}
      onClick={() => (on.value = !on.value)}
    >
      {on.value ? '开' : '关'}
    </button>
  )
}
```

## 下一步

- [条件渲染](/guide/essentials/conditional)：用条件表达式切换类名与结构
- [列表渲染](/guide/essentials/list)：为列表项批量生成类名和样式
