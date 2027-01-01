---
description: 类型参考：@actview/jsx 的 VNode、组件与元素属性类型，以及 @actview/runtime-core 的运行时类型。
---

# 类型参考 {#utility-types}

本页列出当前公开导出的类型与关键字段。编写 JSX、元素属性和组件 props 类型时使用 `@actview/jsx`；编写运行时实例、应用配置和 Context 类型时使用 `@actview/runtime-core` 或 `actview` 聚合入口。

| 导入来源 | 主要类型 |
| --- | --- |
| `actview` | `App`、`AppConfig`、`InheritAttrs`、`MountOptions`、`Plugin`、`ComponentOptions`、`SetupContext`、`Context`，以及 `Ref`、`ComputedRef`、`WatchHandle` 等响应式类型 |
| `@actview/jsx` | `VNode`、`VNodeTypes`、`VNodeKey`、`VNodeChild`、`VNodeChildren`、`VNodeChildLeaf`、`VNodeArrayChildren`、`LazyVNode`、`Component`、`ComponentFunction`、`PropsOf`、`FormEvent`、`EventHandler`、`DOMAttributes`、`AriaAttributes`、`ClassValue`、`HTMLAttributes`、`SVGAttributes` 及各 HTML 元素属性类型 |
| `@actview/runtime-core` | `AppConfig`、`AppContext`、`ComponentInstance`、`ComponentOptions`、`SetupContext`、`InheritAttrs`、`Context`、`ErrorCapturedHook`，并再导出 `Component` |
| `@actview/reactivity` | 响应式类型；同一组类型也由 `actview` 导出 |

## Component 与组件函数

```ts
type ComponentFunction<P = any> = (props: P) => any

interface Component<P = any> {
  (props: P): any
  readonly __setup: (props: P, ctx?: any) => any
  readonly name?: string
}
```

`ComponentFunction` 是用户源码中（编译前）的普通组件函数 `(props) => JSX`。`Component` 是编译产物与 `defineComponent` 返回值的统一组件视图：运行时是 `{ __setup, name? }` 普通对象；类型层带调用签名，供 TypeScript 做 JSX 标签检查，运行时不能当函数调用。

```tsx
import type { Component } from '@actview/jsx'

function renderWidget(Widget: Component<{ title: string }>) {
  return <Widget title="你好" />
}
```

组件类型统一使用 `Component`（组件对象）或 `ComponentFunction`（用户函数）；`defineComponent` 的返回值类型是 `Component<...>`。

### PropsOf

```ts
type PropsOf<T> = T extends {
  __setup: (props: infer P, ...args: any[]) => any
}
  ? P
  : T extends (props: infer P, ...args: any[]) => any
    ? P
    : {}
```

`PropsOf` 从 `Component` 或 `ComponentFunction` 推导第一个 props 参数的类型。它支持编译产物、`defineComponent` 的结果与普通函数组件：

```ts
import type { PropsOf } from '@actview/jsx'
import type { Greeting } from './Greeting'

type GreetingProps = PropsOf<typeof Greeting>
```

`PropsOf` 不校验组件是否合法；无法推导时得到 `{}`。

## VNode 与子节点类型

```ts
type VNodeKey = string | number | null

type VNodeTypes =
  | string
  | symbol
  | Component<any>
  | ComponentFunction<any>

interface VNode<Type = VNodeTypes> {
  $$typeof: symbol
  type: Type
  key: VNodeKey
  ref: any
  props: Record<string, any> | null
  el?: Node | null
}

type VNodeChildLeaf =
  | VNode
  | string
  | number
  | boolean
  | null
  | undefined
  | void

type VNodeChild = VNodeChildLeaf

type VNodeChildren = VNodeChildLeaf | VNodeArrayChildren

type VNodeArrayChildren = Array<
  VNodeChildLeaf | VNodeArrayChildren
>

type LazyVNode = () => VNode
```

- `VNode.type` 可以是原生标签名、`Fragment` 符号、用户函数组件或 `Component` 对象。
- `VNode.props` 是传给标签或组件的 props；`key` 与 `ref` 存放在 VNode 顶层，不进入 props。
- `VNode.el` 在渲染后指向对应的 DOM；组件与 Fragment 的 DOM 可能位于其子树中。
- `VNodeChild` 包含 `void`；`VNodeChildren` 支持递归嵌套数组；`LazyVNode` 是组件 `setup` 返回的渲染函数类型。

::: tip 从 @actview/jsx 导入
编写 JSX 与组件类型时，请从 `@actview/jsx` 导入 VNode 相关类型。`@actview/runtime-core` 根入口也导出同名的 `VNodeChild` / `VNodeChildren`，但那是运行时内部使用的较窄定义（不含 `void`、数组不递归）；两套类型不要混用。
:::

## 事件类型

```ts
interface FormEvent extends Event {
  target: EventTarget & {
    value: string
    checked: boolean
  }
}

type EventHandler<E extends Event = Event> = {
  bivarianceHack(event: E): void
}['bivarianceHack']
```

`FormEvent` 当前**不是泛型**，不要附加泛型参数。它的 `target` 上直接提供 `value: string` 与 `checked: boolean`，适用于 `onInput`、`onChange`、`onSubmit` 等表单事件。

```tsx
import { ref } from 'actview'
import type { FormEvent } from '@actview/jsx'

const text = ref('')
const checked = ref(false)

<input
  value={text.value}
  onInput={(event: FormEvent) => {
    text.value = event.target.value
  }}
/>

<input
  type="checkbox"
  checked={checked.value}
  onChange={(event: FormEvent) => {
    checked.value = event.target.checked
  }}
/>
```

`EventHandler<E>` 是事件处理器类型，使用双变（bivariance）方法技巧，允许更窄的元素事件处理器赋给更宽的事件 prop。事件回调接收浏览器原生 DOM 事件，没有合成事件包装。事件属性均使用 camelCase 名称，例如 `onClick`、`onInput`、`onChange`、`onMouseDown`。

`DOMAttributes` 声明的事件 props：

| 类别 | 事件属性 |
| --- | --- |
| 鼠标 | `onClick`、`onDblClick`、`onMouseDown`、`onMouseUp`、`onMouseMove`、`onMouseEnter`、`onMouseLeave`、`onMouseOver`、`onMouseOut`、`onContextMenu` |
| 键盘 | `onKeyDown`、`onKeyUp`、`onKeyPress` |
| 焦点 | `onFocus`、`onBlur`、`onFocusIn`、`onFocusOut` |
| 表单 | `onInput`、`onChange`、`onSubmit`、`onReset`、`onInvalid`、`onSelect`、`onSearch` |
| 剪贴板 | `onCopy`、`onCut`、`onPaste` |
| 拖拽 | `onDrag`、`onDragStart`、`onDragEnd`、`onDragOver`、`onDragEnter`、`onDragLeave`、`onDrop` |
| 指针 | `onPointerDown`、`onPointerUp`、`onPointerMove`、`onPointerEnter`、`onPointerLeave` |
| 触摸 | `onTouchStart`、`onTouchEnd`、`onTouchMove`、`onTouchCancel` |
| 滚动 / 滚轮 | `onScroll`、`onScrollPassive`、`onWheel` |
| 媒体 / 资源 | `onLoad`、`onError`、`onAbort`、`onCanPlay`、`onEnded`、`onLoadedData`、`onPause`、`onPlay`、`onPlaying`、`onProgress`、`onTimeUpdate`、`onVolumeChange`、`onWaiting` |
| 动画 / 过渡 | `onAnimationStart`、`onAnimationEnd`、`onTransitionEnd` |
| 捕获阶段 | `onClickCapture`、`onMouseDownCapture`、`onMouseUpCapture`、`onKeyDownCapture`、`onKeyUpCapture`、`onFocusCapture`、`onBlurCapture`、`onChangeCapture`、`onInputCapture`、`onSubmitCapture`、`onScrollCapture` |

事件处理器参数类型与事件类别对应：鼠标事件为 `MouseEvent`，键盘为 `KeyboardEvent`，焦点为 `FocusEvent`，表单为 `FormEvent`，剪贴板为 `ClipboardEvent`，拖拽为 `DragEvent`，指针为 `PointerEvent`，触摸为 `TouchEvent`，滚动为 `Event`，滚轮为 `WheelEvent`，动画为 `AnimationEvent`，过渡为 `TransitionEvent`。

## HTML 与 SVG 属性类型

```ts
interface AriaAttributes {
  [key: `aria-${string}`]:
    | string
    | number
    | boolean
    | undefined
}

type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, any>
```

### HTMLAttributes

```ts
interface HTMLAttributes extends AriaAttributes, DOMAttributes {
  children?: VNodeChildren
  key?: string | number | null
  ref?: any
  id?: string
  class?: ClassValue
  className?: ClassValue
  style?: string | Record<string, string | number | undefined>
  title?: string
  hidden?: boolean
  tabIndex?: number
  role?: string
  inputMode?:
    | 'none'
    | 'text'
    | 'tel'
    | 'url'
    | 'email'
    | 'numeric'
    | 'decimal'
    | 'search'
  [key: `data-${string}`]: unknown
}
```

上例为常用字段节选。`HTMLAttributes` 继承 `AriaAttributes` 与 `DOMAttributes`，因此同时包含 `aria-*`、`data-*` 和全部事件 props。它没有宽泛的字符串索引签名：未声明的自定义属性不会自动通过类型检查，请使用 `data-*` 或组件自己声明的 props。

`class` 与 `className` 都接收 `ClassValue`：字符串、数字、布尔值、数组和对象都会被归一化。`style` 接收 CSS 字符串或样式对象，对象值可为字符串、数字或 `undefined`。

### 各 HTML 元素类型

```ts
interface InputHTMLAttributes extends HTMLAttributes {
  type?:
    | 'text'
    | 'password'
    | 'email'
    | 'number'
    | 'checkbox'
    | 'radio'
    | 'file'
    | 'submit'
    | 'reset'
    | 'button'
    | 'range'
    | 'date'
    | 'time'
    | 'color'
    | 'hidden'
    | 'search'
    | 'tel'
    | 'url'
    | 'month'
    | 'week'
    | 'datetime-local'
  value?: string | number | readonly string[]
  checked?: boolean
  disabled?: boolean
  placeholder?: string
  readonly?: boolean
  readOnly?: boolean
  required?: boolean
  name?: string
  min?: number | string
  max?: number | string
  step?: number | string
  autoComplete?: string
  defaultValue?: string | number | readonly string[]
  // 其余字段见源码类型
}

interface AnchorHTMLAttributes extends HTMLAttributes {
  href?: string
  target?: string
  download?: string | boolean
  rel?: string
  hreflang?: string
  hrefLang?: string
  referrerPolicy?: string
  type?: string
  ping?: string
}
```

`InputHTMLAttributes` 的 `type` 收窄为具体联合类型，并同时接受 `readonly` 与 `readOnly` 两种写法。其余按元素细分的类型均由 `@actview/jsx` 导出：

| 类别 | 类型 |
| --- | --- |
| 表单与控件 | `TextareaHTMLAttributes`、`SelectHTMLAttributes`、`OptionHTMLAttributes`、`ButtonHTMLAttributes`、`FormHTMLAttributes`、`LabelHTMLAttributes`、`OutputHTMLAttributes`、`OptgroupHTMLAttributes`、`ProgressHTMLAttributes`、`MeterHTMLAttributes` |
| 媒体与资源 | `ImgHTMLAttributes`、`MediaHTMLAttributes`、`SourceHTMLAttributes`、`TrackHTMLAttributes`、`IframeHTMLAttributes`、`ScriptHTMLAttributes`、`StyleHTMLAttributes`、`LinkHTMLAttributes`、`MetaHTMLAttributes`、`ObjectHTMLAttributes` |
| 表格与列表 | `TableHTMLAttributes`、`ColHTMLAttributes`、`OlHTMLAttributes`、`LiHTMLAttributes`、`DataHTMLAttributes` |
| 其他元素 | `AreaHTMLAttributes`、`BlockquoteHTMLAttributes`、`QuoteHTMLAttributes`、`DelHTMLAttributes`、`InsHTMLAttributes`、`DialogHTMLAttributes`、`DetailsHTMLAttributes`、`TimeHTMLAttributes`、`HtmlHTMLAttributes`、`ParamHTMLAttributes`、`MapHTMLAttributes`、`MenuHTMLAttributes` |

### SVGAttributes

```ts
interface SVGAttributes extends AriaAttributes, DOMAttributes {
  children?: VNodeChildren
  class?: ClassValue
  id?: string
  lang?: string
  style?: string | Record<string, string | number | undefined>
  viewBox?: string
  d?: string
  points?: string
  cx?: number | string
  cy?: number | string
  r?: number | string
  fill?: string
  stroke?: string
  transform?: string
  href?: string
  xlinkHref?: string
  xmlns?: string
  // 其余字段见源码类型
}
```

所有 SVG 标签在 JSX 中使用 `SVGAttributes`；几何坐标类属性接受 `number | string`。SVG 元素同样继承 `AriaAttributes` 与 `DOMAttributes`，因此可以使用事件 props 与 ARIA 属性。

## 全局 JSX 命名空间

`@actview/jsx` 在加载时声明全局 `JSX` 命名空间。配置：

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@actview/jsx"
  }
}
```

命名空间的关键内容：

```ts
declare global {
  namespace JSX {
    type Element = VNode
    type ElementType = VNodeTypes
    type ArrayElement = VNode[]
    type Child =
      | VNode
      | string
      | number
      | boolean
      | null
      | undefined
    type Children = Child | Child[]

    interface IntrinsicAttributes {
      key?: string | number | null
      ref?: any
    }

    interface ElementChildrenAttribute {
      children: unknown
    }

    interface IntrinsicElements {
      // 全部 HTML / SVG 标签各有具体的属性类型，例如：
      input: InputHTMLAttributes
      a: AnchorHTMLAttributes
      svg: SVGAttributes
      // 未知标签回退为 HTMLAttributes
      [tag: string]: HTMLAttributes
    }
  }
}
```

- 每个 HTML 元素映射到对应的 `*HTMLAttributes`，每个 SVG 元素映射到 `SVGAttributes`；未列出的标签使用 `HTMLAttributes` 作为兜底。
- `key` 的类型是 `string | number | null`，`ref` 是 `any`。
- 组件的 JSX props 使用“组件声明的 props + 未被声明的 HTML 通用属性”合并规则：`P & Omit<HTMLAttributes, keyof P>`。声明过的 props 保持自己的类型，其余 `class`、`style`、`id`、`on*`、`data-*`、`aria-*` 等 HTML 属性仍可使用；未声明的自定义属性会报类型错误。

组件 JSX 的合并规则对应全局声明：

```ts
type LibraryManagedAttributes<C, P> =
  P & Omit<HTMLAttributes, keyof P>
```

## 应用与运行时类型

### AppConfig 与 InheritAttrs

```ts
type InheritAttrs = false | readonly string[]

interface AppConfig {
  errorHandler?: (
    err: unknown,
    instance: ComponentInstance | null | undefined,
    info: string,
  ) => void
  inheritAttrs?: InheritAttrs
}
```

`inheritAttrs` 默认值为 `['class', 'style', 'data-v-*']`，设为 `false` 关闭自动透传。`AppConfig` 与 `InheritAttrs` 由 `actview` 与 `@actview/runtime-core` 都导出；`ComponentInstance` 不在 `actview` 聚合入口中，需从 `@actview/runtime-core` 导入。

### AppContext 与 ComponentInstance

```ts
interface AppContext {
  config: AppConfig
  contextValues: ComponentContextValues
}

type ComponentContextValues = Map<Context<any>, unknown>
```

`AppContext`、`ComponentContextValues` 不在 `actview` 聚合入口中，需从 `@actview/runtime-core` 导入。

`ComponentInstance` 是 `getCurrentInstance()` 的返回类型。它在 `ComponentSetupState` 的基础上补充客户端运行字段；常用字段如下：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `number` | 组件实例编号，用于 `useId` 等。 |
| `name` | `string` | 组件名，未命名时为 `Anonymous`。 |
| `props` | `any` | 组件收到的 props；客户端为 `shallowReactive` 代理。 |
| `parent` | `ComponentInstance \| null` | 父组件实例。 |
| `appContext` | `AppContext \| null \| undefined` | 所属应用上下文。 |
| `contextValues` | `ComponentContextValues` | 当前组件可见的 Context 值表。 |
| `scope` | `EffectScope` | 组件自身的作用域。 |
| `setup` | `(props: any) => () => any` | 组件的 setup 函数。 |
| `render` | `() => any` | 当前渲染函数。 |
| `subTree` | `VNode \| null` | 组件渲染出的子树。 |
| `update` | `() => void` | 请求组件更新。 |
| `unmount` | `() => void` | 卸载组件。 |
| `isMounted` | `boolean` | 是否已经完成首次挂载。 |
| `container` | `any` | 渲染容器。 |
| `isActive` | `() => boolean` | 组件 effect 是否仍存活。 |

它同时继承 `ComponentSetupState` 中的生命周期 hook 数组（`beforeMount`、`mounted`、`beforeUpdate`、`updated`、`beforeUnmount`、`unmounted`、`activated`、`deactivated`、`errorCaptured`、`serverPrefetch`、`renderTracked`、`renderTriggered`）。这些字段主要供运行时与高级工具使用。

### App、MountOptions 与 Plugin

```ts
interface App {
  readonly config: AppConfig
  setConfig(config: Partial<AppConfig>): this
  use<Options extends unknown[]>(
    plugin: Plugin<Options>,
    ...options: Options
  ): this
  setContext<T>(context: Context<T>, value: T): this
  mount(container: string | Element, options?: MountOptions): void
  unmount(): void
  onUnmount(cleanup: () => any): void
}

interface MountOptions {
  hydrate?: boolean
}

type Plugin<Options extends unknown[] = unknown[]> =
  | ((app: App, ...options: Options) => any)
  | {
      install: (app: App, ...options: Options) => any
    }
```

`App`、`MountOptions`、`Plugin` 由 `actview` 导出。行为说明见[应用实例](./application)。

### ComponentOptions、SetupContext 与 Context

```ts
interface SetupContext {}

interface ComponentOptions<Props = Record<string, any>> {
  setup: (props: Props, ctx: SetupContext) => any
  name?: string
}

interface Context<T> extends Component<{
  value?: T
  children?: any
}> {
  readonly Provider: Component<{
    value?: T
    children?: any
  }>
}
```

`SetupContext` 目前是空的预留接口，没有 attrs、slots、emit 或注入表。`Context<T>` 本身是组件标签，`Provider` 是它的 Provider 组件；`Context`、`ComponentOptions`、`SetupContext` 由 `actview` 与 `@actview/runtime-core` 都导出。

### ErrorCapturedHook

```ts
type ErrorCapturedHook = (
  err: unknown,
  instance: ComponentInstance | null,
  info: string,
) => boolean | void
```

返回 `false` 会阻止错误继续向上传播。`ErrorCapturedHook` 从 `@actview/runtime-core` 导出，未通过 `actview` 聚合入口导出。

### 响应式类型

`Ref<T, S = T>`、`ShallowRef`、`ComputedRef<T>`、`WritableComputedRef<T, S>`、`MaybeRef`、`MaybeRefOrGetter`、`ToRef`、`ToRefs`、`WatchSource`、`WatchCallback`、`WatchOptions`、`WatchEffectOptions`、`WatchHandle`、`Reactive`、`ShallowReactive`、`DeepReadonly`、`UnwrapRef`、`UnwrapNestedRefs`、`DebuggerOptions`、`DebuggerEvent` 等类型由 `actview` 导出。按用途分组的说明见[响应式核心](./reactivity-core)。

## 导入示例

```ts
import type {
  App,
  AppConfig,
  InheritAttrs,
  MountOptions,
  Plugin,
} from 'actview'

import type {
  Component,
  FormEvent,
  HTMLAttributes,
  InputHTMLAttributes,
  SVGAttributes,
  VNode,
} from '@actview/jsx'

import type {
  AppContext,
  ComponentInstance,
  ComponentOptions,
  Context,
  ErrorCapturedHook,
  SetupContext,
} from '@actview/runtime-core'
```

元素属性类型统一使用 `HTML*Attributes` 命名，组件类型使用 `Component` / `ComponentFunction`。

## 下一步

- [API：组合式 API](./composition-api)：`defineComponent`、props、生命周期与 Context
- [API：渲染函数与 JSX](./render-function)：VNode、JSX 运行时与事件
- [API：响应式核心](./reactivity-core)：响应式类型与 API
- [指南：TypeScript](/guide/typescript)：TypeScript 配置与类型使用
