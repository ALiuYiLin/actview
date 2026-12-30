# @actview/compiler

ActView 编译器：

- 主入口：Babel `defineComponent` 转换插件与共享 Babel 宿主壳
- `@actview/compiler/vite`：Vite 适配插件

编译产物从 `actview` 导入 `defineComponent`。

## 使用

```ts
import { defineComponentPlugin } from '@actview/compiler'
import { actviewPlugin } from '@actview/compiler/vite'
```

Vite 项目通常只需要：

```ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({ plugins: [actviewPlugin()] })
```

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
