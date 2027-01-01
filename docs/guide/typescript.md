---
description: TypeScript 支持：JSX 类型、组件 props 类型、真实可用的类型工具与表单事件类型。
---

# TypeScript {#typescript}

ActView 使用 TypeScript 编写，类型底座由 `@actview/jsx` 提供：原生元素的属性、原生 DOM 事件、组件 props 与 VNode 都有对应类型。

## 配置

```json [tsconfig.json]
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM"],
    "types": ["vite/client"],
    "strict": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "jsxImportSource": "@actview/jsx",
    "verbatimModuleSyntax": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

关键是 `jsx` 与 `jsxImportSource`：TypeScript 会使用 `@actview/jsx/jsx-runtime`，并加载该运行时的全局 JSX 类型声明。JSX 请写在 `.tsx` / `.jsx` 文件中；`verbatimModuleSyntax` 开启时，类型导入请使用 `import type`。

## JSX 类型

配置好 `jsxImportSource` 后，编辑器会为 JSX 提供以下类型信息：

- **HTML 与 SVG 元素**：常见标签都有对应的属性类型，例如输入框使用 `InputHTMLAttributes`，文本域使用 `TextareaHTMLAttributes`；
- **ARIA 与 `data-*`**：`aria-*` 和 `data-*` 属性允许使用；
- **事件**：事件 prop 使用 camelCase（`onClick`、`onChange`、`onKeyDown`），处理函数的参数会推断为原生 DOM 事件；
- **自定义属性**：原生元素上未声明的任意属性会报错，请使用 `data-*`，或把自定义数据声明为组件 prop。

组件内的常见写法：

```tsx
import { ref } from 'actview'

export function NameInput() {
  const name = ref('')

  return (
    <input
      value={name.value}
      onChange={(e) => (name.value = e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') console.log(name.value)
      }}
    />
  )
}
```

`e.target.value` 和 `e.key` 的类型都由 JSX 事件类型给出，不需要手动定义事件接口。JSX 中不会自动解包 ref，读取 `ref` 仍然要写 `.value`。

## 组件 props 类型

### 自动包装的函数组件

直接给函数组件参数标注 props 类型：

```tsx
export function Greeting(props: { name: string; disabled?: boolean }) {
  return <button disabled={props.disabled}>你好，{props.name}！</button>
}
```

在源码层面，`Greeting` 是普通的 `ComponentFunction<{ name: string; disabled?: boolean }>`；构建时编译器会把它转换为返回 `Component` 视图的 `defineComponent` 调用。JSX 中两种视图都可以作为标签使用，props 检查使用组件声明的类型。

::: warning 自动包装有严格形态要求
编译器只包装首字母大写、非 async / generator 的函数声明（`function Greeting()`、`export function Greeting()`、`export default function Greeting()`）和本文件内的 `const Greeting = function () {}`（不支持 `export const` 形式）。函数体必须只有一个末尾 `return`，且返回参数直接是 JSX 元素或 Fragment；不能用箭头函数组件，不能把 `return () => <JSX />` 当作自动组件，也不能在 return 中使用三元表达式或变量（条件应写在 JSX 内部）。需要自定义 setup 时使用 `defineComponent`。详见 [编译器与构建](/guide/in-depth/compiler)。
:::

使用组件时，props 检查规则是 **声明类型 `P` 加 `Omit<HTMLAttributes, keyof P>`**：

```tsx
<Greeting name="ActView" />                         // ✅
<Greeting name="ActView" class="btn" />             // ✅ class 是通用 HTML 属性
<Greeting name="ActView" onClick={() => {}} />      // ✅ onClick 来自 DOMAttributes
<Greeting name="ActView" data-testid="greeting" />  // ✅ data-* 可用

<Greeting />                                        // ❌ 缺少 name
<Greeting name={42} />                              // ❌ name 必须为 string
<Greeting name="ActView" foo="bar" />               // ❌ foo 未声明，也不是 HTML 属性
```

因此，组件会自动接受 `class`、`style`、事件 prop、`data-*`、`aria-*` 等通用 HTML 属性，同时保留自己声明的 prop 类型。组件显式声明的 prop 优先；未声明的自定义 prop 不会被放行。

### 手动 `defineComponent`

当组件需要非标准 setup（例如自定义 render 返回、异步 setup 或显式命名）时，手动使用 `defineComponent`。这种写法中，setup 只执行一次，**必须返回一个 render 函数**，由该 render 函数在每次渲染时返回 JSX：

```tsx
import { defineComponent } from 'actview'
import type { Component, PropsOf } from '@actview/jsx'

export const GreetingCard: Component<{ name: string }> = defineComponent(
  (props: { name: string }) => {
    // setup：每个组件实例执行一次
    return () => <p>你好，{props.name}！</p> // setup 返回 render 函数
  }
)

type GreetingCardProps = PropsOf<typeof GreetingCard> // { name: string }
```

这里的 `return () => <p>` 是手动 `defineComponent` 的 setup 返回值。由编译器自动包装的函数组件仍然只写一个末尾的 `return <JSX />`，不需要也不应该写成返回函数的形态。

`key` 和 `ref` 是 VNode 的保留字段：所有 JSX 标签都可以使用，它们不会进入组件 props。元素 `ref` 指向 DOM，组件 `ref` 指向组件实例。

## 类型工具

以下类型从 `@actview/jsx` 导入：

```tsx
import type {
  Component,
  ComponentFunction,
  PropsOf,
  VNode,
  VNodeTypes,
} from '@actview/jsx'
```

| 类型 | 说明 |
| --- | --- |
| `Component<P>` | 编译产物与 `defineComponent` 返回值的唯一组件视图，带 `__setup` |
| `ComponentFunction<P>` | 用户源码中的普通函数组件：`(props: P) => any` |
| `PropsOf<T>` | 从 `Component<P>` 或 `ComponentFunction<P>` 推导 props 类型 `P` |
| `VNode` | VNode 描述对象：`type`、`key`、`ref`、`props`，渲染后带 `el?` |
| `VNodeTypes` | JSX 标签类型：原生标签、Fragment 或组件 |
| `VNodeKey` / `VNodeChild` / `VNodeChildren` / `LazyVNode` | key、children 与 render 返回值类型 |
| `FormEvent` | 表单事件接口；非泛型，`target` 带 `value` / `checked` |
| `EventHandler<E>` | 原生 DOM 事件处理函数类型 |
| `DOMAttributes` | 所有 DOM 事件 prop |
| `HTMLAttributes` / `SVGAttributes` | HTML / SVG 通用属性 |
| `InputHTMLAttributes` / `TextareaHTMLAttributes` / `SelectHTMLAttributes` 等 | 具体元素的专属属性 |
| `ClassValue` | `class` / `className` 的值类型 |

`Component` 与 `ComponentFunction` 的区别：

- 源码中编写的函数组件是 `ComponentFunction<P>`；
- 编译器产物和 `defineComponent` 的返回值是 `Component<P>`（运行时是带 `__setup` 的对象）；
- JSX 标签两者都接受。`PropsOf<T>` 对两种形态都能推导 props。

一个使用 `ComponentFunction` 与 `PropsOf` 的例子：

```tsx
import type { ComponentFunction, PropsOf } from '@actview/jsx'

function Button(props: { label: string; disabled?: boolean }) {
  return <button disabled={props.disabled}>{props.label}</button>
}

const button: ComponentFunction<{ label: string; disabled?: boolean }> = Button
type ButtonProps = PropsOf<typeof Button> // { label: string; disabled?: boolean }
```

返回 VNode 的渲染辅助函数可以显式声明返回类型：

```tsx
import type { VNode } from '@actview/jsx'

function renderTitle(text: string): VNode {
  return <h2 class="title">{text}</h2>
}
```

::: warning 使用当前类型名
组件类型只使用 `Component`（编译产物 / `defineComponent`）和 `ComponentFunction`（源码函数组件）这两个名字。`ComponentType`、`ComponentObject`、`HtmlProps`、`InputProps` 以及泛型 `FormEvent<...>` 都不是当前导出；元素属性请使用 `HTMLAttributes`、`InputHTMLAttributes`、`SelectHTMLAttributes` 等真实名称。
:::

## 表单事件类型

`FormEvent` 不是泛型接口。它的 `target` 已经声明了 `value: string` 和 `checked: boolean`，因此可以直接读取用户输入，不需要类型参数：

```tsx
import { ref } from 'actview'
import type { FormEvent } from '@actview/jsx'

export function SearchInput() {
  const keyword = ref('')

  function handleChange(e: FormEvent) {
    keyword.value = e.target.value
  }

  return <input value={keyword.value} onChange={handleChange} />
}
```

不要写 `FormEvent<HTMLInputElement>`。如果 inline 回调，参数类型会自动推断，通常不需要显式标注；把回调抽成具名函数时才需要导入 `FormEvent`。输入框、文本域、select 的 `onChange`，以及 `onInput`、`onSubmit`，回调参数都是 `FormEvent`。

`FormEvent` 的 `target` 不是完整的元素类型：例如多选 `select` 需要读取 `selectedOptions` 时，应使用 `instanceof HTMLSelectElement` 收窄，或用类型断言获取具体元素。完整示例见 [表单绑定](/guide/essentials/forms)。

## 样式与 class 类型

`class` 接受 `ClassValue`，`style` 的对象形态接受 `Record<string, string | number | undefined>`：

```tsx
import { ref } from 'actview'

const baseStyle: Record<string, string | number | undefined> = {
  '--accent': '#3ecf8e',
  padding: 8,
}

export function Badge() {
  const active = ref(false)

  return (
    <span
      class={['badge', { active: active.value }]}
      style={{ ...baseStyle, fontSize: active.value ? '16px' : undefined }}
    >
      ActView
    </span>
  )
}
```

CSS 变量使用带 `--` 的字符串键即可，无需类型断言；把样式对象提取为变量时，可以像 `baseStyle` 一样标注为 `Record<string, string | number | undefined>`。数字值在多数布局属性上会自动补 `px`，但 `fontWeight`、`lineHeight`、`opacity` 等无单位属性保留数字。依赖响应式状态的样式请在 JSX 中构造对象，或用 `computed` 派生，避免在 setup 中只创建一次而错过更新。

## 下一步

- [快速上手](/guide/quick-start)：完整工程配置与第一个组件
- [Props](/guide/components/props)：props 的响应式语义与类型
- [表单绑定](/guide/essentials/forms)：`FormEvent` 在表单控件中的用法
- [编译器与构建](/guide/in-depth/compiler)：自动包装的完整规则
