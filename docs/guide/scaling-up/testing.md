---
description: 使用 Vitest 与 happy-dom/jsdom 测试 ActView 组件：挂载、事件、异步更新、SSR 快照、水合与清理。
---

# 测试 {#testing}

ActView 当前没有官方的 `@actview/testing` 测试工具包，也没有专门的 DevTools 包。组件测试直接基于 `createApp`、`nextTick` 和 DOM API，配合 Vitest 与 happy-dom 或 jsdom 即可完成，不需要额外安装测试适配器。

## 安装与配置

```bash
pnpm add -D vitest happy-dom
```

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
  test: {
    environment: 'happy-dom',
  },
})
```

`actviewPlugin()` 会在测试运行时转换组件函数和 JSX；这与应用构建使用的是同一套规则。如果测试文件直接写 JSX 组件，也需要这个插件。

::: tip 直接引用仓库源码时
如果测试直接导入本仓库的源码包，而不是已构建的发行产物，还需要像根目录的 `vitest.config.ts` 那样定义开发期常量：

```ts
export default defineConfig({
  define: { __DEV__: 'true' },
  // ...
})
```
:::

也可以使用 jsdom：

```bash
pnpm add -D jsdom
```

然后在配置文件里设置 `environment: 'jsdom'`，或在某个测试文件顶部加一行注释：

```ts
// @vitest-environment jsdom
```

## 挂载组件

下面是一个最小组件及其测试：

```tsx
// src/Counter.tsx
import { ref } from 'actview'

export function Counter() {
  const count = ref(0)

  return (
    <button class="inc" onClick={() => count.value++}>
      计数：{count.value}
    </button>
  )
}
```

```tsx
// src/Counter.test.tsx
import { afterEach, describe, expect, it } from 'vitest'
import { createApp, nextTick, type App } from 'actview'
import { Counter } from './Counter'

const apps: App[] = []
const hosts: HTMLElement[] = []

function mount(component: any) {
  const host = document.createElement('div')
  document.body.appendChild(host)

  const app = createApp(component)
  app.mount(host)

  apps.push(app)
  hosts.push(host)
  return { app, host }
}

afterEach(() => {
  for (const app of apps.splice(0)) {
    app.unmount()
  }
  for (const host of hosts.splice(0)) {
    host.remove()
  }
})

describe('Counter', () => {
  it('点击后更新计数', async () => {
    const { host } = mount(Counter)
    const button = host.querySelector('.inc') as HTMLButtonElement
    expect(button.textContent).toContain('0')

    button.dispatchEvent(new Event('click'))
    await nextTick()

    expect(button.textContent).toContain('1')
  })
})
```

要点：

- 使用 `createApp(Component).mount(container)` 挂载真实应用，不需要测试渲染器；
- `app.mount` 接受 DOM 元素或 CSS 选择器作为容器；
- 事件同步触发后，组件更新会进入调度队列，需要 `await nextTick()` 再断言 DOM；
- 同一个 DOM 节点会被 patch 复用，所以可以提前保存元素引用再断言其文本。

## 等待异步更新

响应式更新通常只需一次 `nextTick`。涉及 Promise、动态导入或宏任务时，当前微任务可能还没有把更新排入队列，可以再等一个宏任务：

```ts
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
```

例如异步 setup：

```tsx
import { expect, it } from 'vitest'
import { defineComponent } from 'actview'

const AsyncPanel = defineComponent(async function () {
  await Promise.resolve()
  return () => <div class="async-panel">内容</div>
})

it('等待异步组件完成', async () => {
  const { host } = mount(AsyncPanel)
  await flush()
  expect(host.querySelector('.async-panel')).not.toBeNull()
})
```

`lazy` 的 loader 完成同样需要等待微任务和渲染调度完成；如果测试中手动控制 loader 的 Promise，可以在 resolve 后 `await flush()`。`Transition` 的离开动画会等待双 rAF 和过渡时长，不是同步移除；测试时可以传入明确的 `duration` 并等待相应时间，或只断言动画期间的类名与 DOM 状态。`TransitionGroup` 只支持 `name`，没有 `duration`，需要把 CSS 过渡时长写在列表项已有的基础类上，并在测试中等待相应时间加缓冲。

## 事件与受控输入

事件 prop 使用 camelCase，例如 `onClick`、`onInput`、`onChange`。原生事件可以直接 `dispatchEvent`：

```tsx
import { ref } from 'actview'

function EchoInput() {
  const text = ref('')

  return (
    <div>
      <input
        value={text.value}
        onChange={(e) => (text.value = e.target.value)}
      />
      <span class="echo">{text.value}</span>
    </div>
  )
}
```

```tsx
it('输入后同步显示文本', async () => {
  const { host } = mount(EchoInput)
  const input = host.querySelector('input') as HTMLInputElement

  input.value = 'ActView'
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await nextTick()

  expect(host.querySelector('.echo')!.textContent).toBe('ActView')
})
```

`onChange` 对 `input` / `textarea` 监听的是浏览器的 `input` 事件，因此上面的测试派发 `input` 事件。也可以使用 `@testing-library/user-event` 模拟更接近真实的输入、点击和焦点行为；它不是 ActView 官方 API，只是可选的 DOM 测试工具。

## SSR 快照与水合测试

服务端渲染字符串可以交给 Vitest 快照：

```tsx
import { expect, it } from 'vitest'
import { renderToString } from 'actview'
import { Counter } from './Counter'

it('SSR 输出可以快照', () => {
  expect(renderToString(<Counter />)).toMatchSnapshot()
})
```

首次运行会生成快照文件，后续运行会与快照比对。需要验证异步数据预取时，使用 `renderToStringAsync` 并 `await`：

```tsx
import { expect, it } from 'vitest'
import { renderToStringAsync } from 'actview'
import { App } from './App'

it('等待 onServerPrefetch', async () => {
  const html = await renderToStringAsync(<App />)
  expect(html).toContain('预取后的内容')
})
```

水合测试可以先渲染，再挂载到同一容器：

```tsx
import { expect, it } from 'vitest'
import { createApp, nextTick, renderToString } from 'actview'
import { Counter } from './Counter'

it('水合后复用 DOM 并绑定事件', async () => {
  const host = document.createElement('div')
  host.innerHTML = renderToString(<Counter />)
  document.body.appendChild(host)

  const button = host.querySelector('.inc') as HTMLButtonElement
  const app = createApp(Counter)
  app.mount(host, { hydrate: true })

  // 同一个 DOM 元素被复用
  expect(host.querySelector('.inc')).toBe(button)

  button.dispatchEvent(new Event('click'))
  await nextTick()
  expect(button.textContent).toContain('1')

  app.unmount()
  host.remove()
})
```

注意 SSR 与水合场景中的 `useId`：两端必须渲染相同的组件树和遍历顺序，否则 id 和节点结构可能不匹配。测试数据也应保持两端一致，以覆盖真正的水合路径。

## 测试内置组件

- **Teleport**：先把目标容器加入 `document.body`，断言内容出现在目标中；记得在 `afterEach` 中移除目标节点。`to` 指向不存在的目标时会有告警，可配合 `vi.spyOn(console, 'warn')` 断言。
- **Transition / TransitionGroup**：`Transition` 的 `appear`、进入/离开类，以及 `Transition` / `TransitionGroup` 的 DOM 移除都是异步的。可以在 `Transition` 的 `appear` 后立即断言初始类名，再用 `duration` 的值等待完成。
- **KeepAlive**：切换后等待 `nextTick`，再断言 `onActivated` / `onDeactivated` 的调用顺序；这些钩子通过 post-render 队列执行。
- **Suspense / lazy**：让 loader 返回可控的 Promise，在 pending 时断言 fallback 和 `display:none` 的 children 包装，resolve 后 `await flush()` 再断言真实内容。
- **ErrorBoundary**：先让组件正常渲染，再修改响应式标志触发渲染期抛错，`await nextTick()` 后断言 fallback 出现。

## 清理与隔离

- 每个测试用例都应调用 `app.unmount()`，让组件卸载钩子和由运行时管理的清理逻辑执行；
- 再把临时容器从 `document.body` 移除，避免 DOM 和选择器泄漏到下一个用例；
- 模块级的响应式单例会跨测试共享。测试 store 时，在 `beforeEach` 中调用 `reset()`，或让每个用例创建新的 store；参见[状态管理](/guide/scaling-up/state-management)；
- 使用 `vi.spyOn` 修改控制台或 DOM 方法后，要在用例结束前恢复，可在 `afterEach` 中调用 `vi.restoreAllMocks()`。

## 下一步

- [服务端渲染](/guide/scaling-up/ssr)：SSR、水合与 `onServerPrefetch`
- [状态管理](/guide/scaling-up/state-management)：可重置的 store 与 Provider 隔离
- [ErrorBoundary](/guide/built-ins/error-boundary)：错误边界测试场景
