# @actview/jsx

**ActView 的 JSX 工厂与类型底座** —— 零依赖的 JSX 运行时与全局类型增强。

`@actview/jsx` 是 monorepo 的最底层包：提供 `jsx`/`jsxs`/`jsxDEV` 等 JSX 工厂函数、`Fragment`、元素类型定义与全局 `JSX.IntrinsicElements` 类型增强。消费方通过 `tsconfig` 的 `jsxImportSource` 接入，编译产物与运行时 VNode 形状由 `Symbol.for('actview.element')` 结构契约对接。

## 核心功能

- **JSX 工厂**：`jsx` / `jsxs` / `jsxDEV` / `createElement` —— Babel/tsc 编译 JSX 时调用的运行时函数
- **`Fragment`**：多根节点片段（`<Fragment>` / `<>...</>`）
- **元素常量**：`ACTVIEW_ELEMENT_TYPE` / `ACTVIEW_FRAGMENT_TYPE`（`Symbol.for` 全局注册表，跨包共享）
- **子路径入口**：`@actview/jsx/jsx-runtime`、`@actview/jsx/jsx-dev-runtime`（`jsxImportSource` 的自动运行时）
- **全局类型增强**：`JSX.IntrinsicElements`（`HtmlProps`/`InputProps` 等），消费方 import 本包即全局生效

## 安装

```bash
pnpm add @actview/jsx
```

## 快速开始

`tsconfig.json`：

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@actview/jsx"
  }
}
```

```tsx
import { Fragment } from '@actview/jsx'

export function App() {
  return (
    <Fragment>
      <div class="a">hi</div>
    </Fragment>
  )
}
```

## API

| 导出 | 说明 |
|---|---|
| `jsx(type, props, ...children)` | JSX 工厂（`react-jsx` 运行时） |
| `jsxs(type, props)` | JSX 工厂（多子元素批量） |
| `jsxDEV(type, props)` | 开发态 JSX 工厂 |
| `createElement(type, props, ...children)` | 手动创建元素（`h` 风格） |
| `isValidElement(obj)` | 判断是否为合法元素（含 `$$typeof`） |
| `Fragment` | 片段符号 |
| `ACTVIEW_ELEMENT_TYPE` / `ACTVIEW_FRAGMENT_TYPE` | 元素类型符号 |
| 类型：`VNode` / `VNodeTypes` / `VNodeKey` / `VNodeChild` / `VNodeChildren` / `Component` / `ComponentFunction` / `PropsOf` / `LazyVNode` / `HtmlProps` / `InputProps` / `FormEvent` | 元素、组件与属性类型 |

> 组件类型只有一个公共视图 `Component`：它是编译产物与 `defineComponent` 返回值的 JSX 标签类型，运行时对应 `{ __setup }` 对象。用户源码组件仍是普通函数类型 `ComponentFunction`。不再区分 `ComponentObject` / `ComponentType` 两套组件视图，`JSX.ElementType` 直接等于 `VNodeTypes`。

## Ref 语义

JSX 工厂不做 props / children 的 ref 自动解包（对齐 Vue render 函数语义）：

- `<Child n={count} />` 原样传递 ref 本体，子组件通过 `props.n.value` / `unref(props.n)` 读取
- `<Child n={count.value} />` 在父组件渲染期取最新值，同样保持响应式
- children 不再接受顶层 ref；需要文本请显式写 `{text.value}`
- `ref` 属性是 VNode 保留字段（存于 `vnode.ref`，不进入 props）：元素 ref → DOM，组件 ref → 组件实例

`rawRef` / `unrefs` / `MaybeRefProps` / `MaybeRefAttrs` 已移除。

## 依赖关系

- **运行时依赖**：无（零依赖底座）
- **被依赖方**：`@actview/runtime-core`（VNode 类型契约）、`@actview/runtime-dom`、`@actview/server-renderer`、`@actview/components`、`actview` 门面包

## 开发

```bash
pnpm build   # Rollup 打包 dist（多 entry：index / jsx-runtime / jsx-dev-runtime / global）
pnpm test    # 走根目录 vitest（packages/jsx/test）
```

## License

MIT
