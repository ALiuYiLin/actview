# @actview/compiler

ActView 编译器：

- 主入口：Babel `defineComponent` 转换插件、官方 JSX transform 封装与共享 Babel 宿主壳
- `@actview/compiler/vite`：Vite 适配插件

组件转换产物从 `actview` 导入 `defineComponent`；JSX 由 Babel 官方
`@babel/plugin-transform-react-jsx` 降级到 `@actview/jsx/jsx-runtime`，
开发模式使用 `@actview/jsx/jsx-dev-runtime`。

## 使用

直接使用 Babel 时需要按顺序组合两个插件：

```ts
import { transformSync } from '@babel/core'
import { defineComponentPlugin, createActviewJsxPlugin } from '@actview/compiler'

const result = transformSync(code, {
  filename: 'App.tsx',
plugins: [defineComponentPlugin, createActviewJsxPlugin()],
parserOpts: { plugins: ['jsx', 'typescript'] },
})
```

> `.ts` 文件请只用 `typescript` parser（避免 `<T>` 泛型箭头被 JSX parser 误判）；
> `createBabelTransform` 已自动处理这一规则。

Vite 项目通常只需要：

```ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({ plugins: [actviewPlugin()] })
```

`actviewPlugin` 会自动组合组件转换与官方 JSX transform，并根据 Vite 的
`serve` / `development` 模式切换 `jsxDEV`。

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
