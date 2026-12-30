# @actview/reactivity

ActView 响应式系统：`reactive` / `ref` / `computed` / `watch` / `watchEffect` / `effectScope` 与更新调度。零依赖，不涉及 DOM 与渲染器。

```ts
import { reactive, computed, watch } from '@actview/reactivity'

const state = reactive({ count: 0 })
const double = computed(() => state.count * 2)
watch(() => state.count, (value) => console.log(value))
```

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
