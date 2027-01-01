# ActView

**ActView** 是一个响应式前端开发框架，结合了 **Vue 的响应式系统**与 **JSX 扩展语法**：用 `reactive` / `ref` / `computed` 管理状态，用 JSX 描述界面，框架自动完成 组件 → 虚拟 DOM → DIFF → 真实 DOM 的渲染与更新。

## 核心特性

- ⚡ **响应式状态**：`reactive` / `ref` / `computed` / `watch` / `watchEffect`，数组方法、`for...in` 全部响应式
- 🧩 **JSX 编写组件**：类 React 的组件写法，搭配 Vue 风格的组合式 API
- 🔄 **高效更新**：虚拟 DOM + keyed diff（LIS 最小移动）+ 调度批处理（`nextTick`）
- 🛠 **完整组件能力**：生命周期钩子、`children` / render props、`KeepAlive`、动态组件、`ErrorBoundary`、`Suspense`、`Teleport`、`Transition`
- 🧱 **清晰分层**：`actview` 统一入口 + `jsx` / `compiler` / `reactivity` / `render` / `components` 五包各司其职
- 📄 **构建期能力**：`renderToString`（VNode → HTML 静态序列化）

## 快速开始

### 方式一：脚手架创建（推荐）

```bash
npx @actview/cli init my-app
cd my-app
pnpm install
pnpm dev
```

初始化过程会询问是否启用 router、是否启用 store、使用哪个包管理器，以及是否立即安装依赖。也可以全局安装后使用 `actview init`：

```bash
npm install -g @actview/cli
actview init my-app
```

> 脚手架文档：[ecosystem/cli/README.md](./ecosystem/cli/README.md)

### 方式二：手动引入

```bash
npm install actview @actview/jsx
npm install -D @actview/compiler
```

`vite.config.ts`：

```ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({ plugins: [actviewPlugin()] })
```

`tsconfig.json` 中设置 `"jsx": "react-jsx"`、`"jsxImportSource": "@actview/jsx"`，然后：

```tsx
import { createApp, reactive } from 'actview'

function App() {
  const state = reactive({ count: 1 })
  return (
    <div>
      <span>hello: {state.count}</span>
      <button onClick={() => state.count++}>+1</button>
    </div>
  )
}

createApp(App).mount('#app')
```

## 示例

```tsx
import { createApp, ref, computed } from 'actview'

function Counter() {
  const count = ref(0)
  const double = computed(() => count.value * 2)
  return (
    <div>
      <p>count: {count.value}（double: {double.value}）</p>
      <button onClick={() => count.value++}>+1</button>
    </div>
  )
}

createApp(Counter).mount('#app')
```

## 文档

- **框架文档**：[docs/](./docs)（仓库内文档站，基于 `@actview/vitepress` 构建）
- **Lucide 文档**：[ecosystem/lucide/docs](./ecosystem/lucide/docs)（独立文档站，使用 `vitepress-actview` 构建）
- **快速创建项目**：[ecosystem/cli/README.md](./ecosystem/cli/README.md)
- **Reka UI 文档**：[ecosystem/reka-ui/docs](./ecosystem/reka-ui/docs)（当前 33 个组件族，含浮层、菜单、选择/输入、滚动与 Toast，使用 `vitepress-actview` 构建）

## 包结构

| 包 | 说明 |
|---|---|
| `actview` | 统一入口（`createApp` / `reactive` / `ref` / ...） |
| `@actview/shared` | 跨包通用工具（[Vue `@vue/shared`](https://github.com/vuejs/core) 子集移植） |
| `@actview/jsx` | JSX 工厂与类型定义 |
| `@actview/compiler` | 编译器（Babel 转换 + `./vite` 子路径适配） |
| `@actview/reactivity` | 响应式系统（Vue 3.5 内核移植 + ActView 调度适配） |
| `@actview/runtime-core` | 平台无关组件运行时（组件/生命周期/上下文/挂载/VNode 工具） |
| `@actview/runtime-dom` | DOM 运行时（renderer / createApp / hydrate / 属性与事件） |
| `@actview/server-renderer` | SSR 序列化（renderToString / renderToStringAsync） |
| `@actview/components` | 内置组件（Teleport / Transition / KeepAlive / ErrorBoundary / Suspense / lazy） |
| `@actview/router` | 官方路由（history / 路径匹配 / 导航守卫 / RouterLink / RouterView） |
| `@actview/store` | 官方状态管理（Pinia 风格 store / 插件 / 订阅） |
| `@actview/lucide` | 官方 Lucide 图标包（图标组件 / LucideProvider / 深导入） |
| `@actview/cli` | 官方脚手架（`actview init`，Handlebars 模板） |
| `@actview/reka-ui` | 原生无障碍 UI 组件（Dialog / Popover / Tabs / Select / Combobox / DropdownMenu / Field / Slider / ScrollArea / Toast 等，源自 Reka UI） |

## 开发与贡献

本仓库（[ActView](https://github.com/actview/actview)）同时是 ActView 的开发与验证仓库：

```bash
pnpm install
pnpm dev:csr        # playground/csr 开发页
pnpm build:packages # Gulp 编排各包 Rollup 构建
pnpm build:csr      # 构建 playground
pnpm test           # 回归测试（vitest + happy-dom）
pnpm test:reka:browser # @actview/reka-ui 真实浏览器回归
pnpm docs:dev       # ActView 文档站开发
pnpm docs:build     # 构建文档站
pnpm lucide:docs:dev   # @actview/lucide 文档站开发
pnpm lucide:docs:build # 构建 @actview/lucide 文档站
pnpm reka-ui:docs:dev   # @actview/reka-ui 文档站开发
pnpm reka-ui:docs:build # 构建 @actview/reka-ui 文档站
```

## 性能基准（js-framework-benchmark）

ActView 已加入 [js-framework-benchmark](https://github.com/krausest/js-framework-benchmark)（keyed 模式），实现位于 [`frameworks/keyed/actview`](https://github.com/ALiuYiLin/js-framework-benchmark/tree/master/frameworks/keyed/actview)。

以下为本地实测数据（Chrome + puppeteer 驱动，3 次迭代取均值，单位 ms），**非官方结果**，仅供参考；官方结果以 [results page](https://krausest.github.io/js-framework-benchmark/index.html) 为准。

> 本次数据对应框架当前实现：P0 运行时短路（patchProps 值比较 / props 引用 / children 引用短路）。

### CPU 基准（total 均值）

| 基准 | vanilla | vue | react-hooks | svelte | solid | preact-hooks | **actview** |
|---|---|---|---|---|---|---|---|
| 创建 1000 行 | 38.5 | 48.4 | 48.2 | 40.6 | 40.2 | 49.0 | **46.6** |
| 替换 1000 行 | 41.0 | 51.2 | 54.8 | 44.6 | 44.5 | 53.9 | **52.1** |
| 局部更新（每第 10 行） | 20.8 | 23.9 | 29.0 | 23.0 | 21.5 | 42.1 | **25.8** |
| 选中行高亮 | 7.5 | 8.6 | 11.1 | 12.0 | 8.8 | 27.0 | **9.9** |
| 交换两行 | 22.7 | 26.5 | 205.8 | 25.4 | 24.0 | 42.0 | **28.8** |
| 删除一行 | 17.9 | 23.2 | 20.4 | 20.1 | 19.0 | 28.1 | **24.4** |
| 创建 10000 行 | 416.9 | 526.3 | 738.9 | 450.3 | 446.8 | 556.3 | **574.4** |
| 大表追加 1000 行 | 42.8 | 51.4 | 54.3 | 44.5 | 44.2 | 55.5 | **55.6** |
| 清空 10000 行 | 15.5 | 23.5 | 31.3 | 19.2 | 21.3 | 24.0 | **29.1** |

### 内存 / 体积 / 首屏

| 基准 | vanilla | vue | react-hooks | svelte | solid | preact-hooks | **actview** |
|---|---|---|---|---|---|---|---|
| ready memory（MB） | 0.58 | 0.86 | 1.17 | 0.62 | 0.61 | 0.65 | **0.68** |
| run memory（MB） | 2.05 | 4.08 | 4.57 | 2.98 | 2.85 | 3.49 | **3.47** |
| 创建/清空 5 轮（MB） | 0.67 | 1.20 | 1.96 | 0.93 | 0.75 | 0.83 | **1.22** |
| 未压缩体积（kB） | 11.7 | 64.4 | 190.3 | 26.6 | 11.5 | 14.7 | **22.8** |
| gzip 体积（kB） | 2.5 | 23.3 | 51.4 | 9.7 | 4.5 | 5.7 | **8.1** |
| 首屏绘制（ms） | 335.8 | 332.1 | 343.3 | 334.4 | 328.3 | 354.0 | **333.0** |

### 复现

```bash
git clone https://github.com/ALiuYiLin/js-framework-benchmark
cd js-framework-benchmark
npm ci && npm run install-local
npm start   # 后台常驻：http://localhost:8080
cd frameworks/keyed/actview && npm ci && npm run build-prod
cd ../.. && node webdriver-ts/dist/benchmarkRunner.js keyed/actview
cd webdriver-ts && npm run results   # 结果表：http://localhost:8080/webdriver-ts-results/dist/index.html
```

## License

MIT。部分响应式与共享工具源码移植自 Vue.js（MIT），版权与许可证全文见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
