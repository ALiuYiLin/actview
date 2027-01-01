---
description: 应用实例 API：createApp、应用配置、插件、Context、挂载与卸载。
---

# 应用实例 {#application}

`createApp` 创建应用实例。应用实例持有应用级配置、插件、Context、根组件与卸载清理，并负责根组件树的挂载和水合。

```ts
import { createApp } from 'actview'
```

## createApp()

```ts
function createApp(
  rootComponent?: unknown,
  rootProps?: Record<string, any>,
): App
```

- `rootComponent`：根组件，通常是经编译器转换的函数组件，或 `defineComponent` 返回的组件对象。
- `rootProps`：传给根组件的 props。挂载时会被浅拷贝一次，之后修改原对象不会驱动根组件更新；`key`、`ref` 不会进入组件 props。
- 返回值是 `App` 实例；配置完成后再调用 `mount`。

```tsx
import { createApp } from 'actview'
import { App } from './App'

createApp(App).mount('#app')
```

根组件同样通过 `setup(props)` 接收全部传入属性：

```tsx
import { createApp, defineComponent } from 'actview'

const Root = defineComponent((props: { message: string }) => {
  return () => <p>{props.message}</p>
})

createApp(Root, { message: '来自 rootProps' }).mount('#app')
```

## App 接口

```ts
interface App {
  /** 应用级配置；只读的应用实例属性，字段仍可修改 */
  readonly config: AppConfig
  /** 合并应用级配置，返回应用实例 */
  setConfig(config: Partial<AppConfig>): this
  /** 安装插件（同一插件只安装一次），返回应用实例 */
  use<Options extends unknown[]>(
    plugin: Plugin<Options>,
    ...options: Options
  ): this
  /** 设置应用级 Context 值，返回应用实例 */
  setContext<T>(context: Context<T>, value: T): this
  /** 挂载应用；容器可以是 CSS 选择器或 DOM 元素 */
  mount(container: string | Element, options?: MountOptions): void
  /** 卸载应用，并执行 onUnmount 注册的清理函数 */
  unmount(): void
  /** 注册应用卸载前的清理函数 */
  onUnmount(cleanup: () => any): void
}
```

`setConfig`、`use`、`setContext` 返回 `this`，可以链式调用；`mount`、`unmount`、`onUnmount` 返回 `void`。

## app.config 与 setConfig()

`app.config` 是 `AppConfig` 对象，当前包含以下字段：

| 字段 | 类型 | 默认值 / 说明 |
| --- | --- | --- |
| `inheritAttrs` | `false \| readonly string[]` | 默认 `['class', 'style', 'data-v-*']`。白名单中的属性保留在组件 props 中，并额外合并到组件的唯一根节点。设为 `false` 关闭自动透传。 |
| `errorHandler` | `(err, instance, info) => void` | 应用级未捕获错误处理器；未设置时走默认错误处理。 |

`setConfig` 是配置应用级能力的入口。它只合并 `errorHandler` 与 `inheritAttrs` 两个字段，传入的 `inheritAttrs` 数组会被拷贝，返回应用实例：

```ts
import { createApp } from 'actview'
import { App } from './App'

const app = createApp(App)

app.setConfig({
  inheritAttrs: ['class', 'style', 'data-v-*'],
  errorHandler(err, instance, info) {
    reportError(err, info)
  },
})
```

`app.config.errorHandler` 仍可直接赋值；`setConfig` 是推荐的新配置方式：

```ts
app.config.errorHandler = (err, instance, info) => {
  reportError(err, info)
}
```

配置应在 `mount` 前完成。`errorHandler` 在任何时候被替换都会影响之后上报的错误；`inheritAttrs` 在组件渲染时读取应用配置。

关闭自动透传：

```ts
app.setConfig({ inheritAttrs: false })
```

`inheritAttrs` 的匹配规则：

- 数组项可以是完整属性名，也可以以 `*` 结尾作为前缀匹配（如 `data-v-*`）；`'*'` 匹配所有属性。
- `class` 与 `className` 按 `class` 处理并合并，`style` 会合并，重复的 class 标记会去重。
- 属性仍保留在组件 props 中；透传只是在渲染结果上做镜像合并。
- 属性会沿着 Fragment 或唯一的子节点继续查找并合并到唯一根节点；多根节点、文本根节点等无法确定唯一根节点时不会自动透传。

透传的完整规则见[指南：根节点属性透传](/guide/components/attrs-fallthrough)。

### errorHandler

`errorHandler` 的类型是：

```ts
(
  err: unknown,
  instance: ComponentInstance | null | undefined,
  info: string,
) => void
```

错误处理顺序：

1. 从错误组件的父组件开始，沿组件树调用 `onErrorCaptured`；某个钩子返回 `false` 时停止传播。
2. 若未被捕获，交给最近的 `ErrorBoundary`。
3. 若仍未处理，调用 `app.config.errorHandler`。
4. 未配置 `errorHandler` 时由运行时输出错误。

`onErrorCaptured` 的 `info` 在渲染错误时为 `'render'`，在生命周期钩子错误时为 `hook:<钩子名>`（例如 `hook:mounted`）。组件渲染与生命周期钩子中的同步异常，以及钩子返回 Promise 的拒绝，都会进入这条错误链。

## app.use()

安装插件。插件可以是函数，也可以是带 `install` 方法的对象：

```ts
type Plugin<Options extends unknown[] = unknown[]> =
  | ((app: App, ...options: Options) => any)
  | { install: (app: App, ...options: Options) => any }
```

```ts
function use<Options extends unknown[]>(
  plugin: Plugin<Options>,
  ...options: Options
): this
```

```ts
import type { App } from 'actview'

function loggerPlugin(app: App, options: { prefix: string }) {
  const previous = app.config.errorHandler
  app.setConfig({
    errorHandler(err, instance, info) {
      console.error(options.prefix, info, err)
      previous?.(err, instance, info)
    },
  })
}

app.use(loggerPlugin, { prefix: '[app]' })

app.use({
  install(app) {
    app.onUnmount(() => console.log('卸载应用'))
  },
})
```

行为：

- 插件按对象身份去重：同一个函数或同一个插件对象在一个应用实例上只安装一次；重复调用不会再次执行，传入的新选项也会被忽略。
- 插件函数以 `(app, ...options)` 调用；对象插件调用其 `install(app, ...options)`。
- 传入既不是函数也没有 `install` 方法的值时，只输出警告并返回应用实例；插件自身抛出异常时会照常向外抛出。

## app.setContext() {#app-setcontext}

为整个应用树设置 Context 值，供根组件及后代通过 `useContext` 读取：

```ts
function setContext<T>(context: Context<T>, value: T): this
```

```ts
import { createApp, createContext } from 'actview'
import { App } from './App'

const ThemeCtx = createContext('light')
const app = createApp(App)

app.setContext(ThemeCtx, 'dark')
app.mount('#app')
```

应用级 Context 表在根组件挂载时被复制为根组件的起始层，所以应在 `mount` 前调用 `setContext`；挂载后再设置不会更新已经挂载的组件树。内层 `Provider` 可以覆盖应用级值。Context 的创建、Provider 写法与消费方式见[组合式 API](./composition-api#context)。

## app.mount()

```ts
interface MountOptions {
  /** true：复用容器中已有的 SSR DOM，执行水合而不是清空重建 */
  hydrate?: boolean
}

function mount(
  container: string | Element,
  options?: MountOptions,
): void
```

容器可以是 CSS 选择器，也可以是实际的 DOM 元素：

```ts
import { createApp } from 'actview'
import { App } from './App'

const app = createApp(App)
app.mount('#app')

// 也可以直接传入元素
const container = document.querySelector('#app')!
createApp(App).mount(container)
```

普通挂载的行为：

- 字符串容器通过 `document.querySelector` 查找；找不到时抛出错误 `[actview] createApp.mount: 找不到容器 <选择器>`。
- 挂载前清空容器内容（`innerHTML = ''`），再渲染根组件。
- 首次渲染同步执行；`onMounted`、`onUpdated` 等 post 钩子在随后的微任务刷新中执行。

水合挂载：

```ts
createApp(App).mount(container, { hydrate: true })
```

`hydrate` 默认为 `false`。开启后会复用容器中的服务端 DOM，不会先清空容器；标签、文本或属性不匹配时会输出警告，并以客户端结果修正。水合的完整行为见[API：服务端渲染](./ssr)。

挂载状态：

- 已经挂载的应用再次调用 `mount` 会输出警告并直接返回，不会重新挂载。
- 已经卸载的应用实例也不能再次挂载；再次调用 `mount` 会输出警告并返回。需要重新挂载时请创建新的应用实例。
- `mount` 返回 `void`，不能继续链式调用其他应用方法。

## app.unmount() 与 app.onUnmount()

```ts
interface App {
  unmount(): void
  onUnmount(cleanup: () => any): void
}
```

`onUnmount` 在应用卸载前注册清理函数，适合插件释放资源：

```ts
const app = createApp(App)

app.onUnmount(() => {
  console.log('应用即将卸载')
})

app.mount('#app')
app.unmount()
```

`unmount` 的行为：

- 应用尚未挂载（或已经卸载）时输出警告并返回。
- 先按注册顺序调用所有 `onUnmount` 清理函数，再卸载根组件树；清理函数返回的 Promise 不会被等待，拒绝会进入应用错误处理。
- 清理函数抛出异常时会交给错误处理链，不会阻断后续清理与根组件卸载。
- 根组件卸载时会触发组件自身的 `onBeforeUnmount`、`onUnmounted` 等生命周期：前者同步执行，后者进入 post 队列。
- 卸载完成后应用实例不可再次挂载。

当前 `onUnmount` 只接受函数；传入其他值会输出警告，不会注册。

## 下一步

- [API：组合式 API](./composition-api)：`defineComponent`、`setup`、生命周期、props 与 Context
- [API：响应式核心](./reactivity-core)：`ref`、`reactive`、`computed`、`watch`
- [指南：Context](/guide/components/context)：应用级 Context 与 Provider 的使用
- [API：服务端渲染](./ssr)：水合与 SSR 限制
