---
description: computed 计算属性：惰性求值、结果缓存、自动追踪依赖与可写 computed。
---

# 计算属性 {#computed}

## 基本用法

`computed()` 接收一个 getter 函数，返回 `ComputedRef`（默认只读）。它和普通函数调用的区别在于 **惰性求值** 与 **结果缓存**：

```tsx
import { ref, computed } from 'actview'

const price = ref(10)
const quantity = ref(2)

const total = computed(() => price.value * quantity.value)
```

- **惰性**：定义 `total` 时不会立即执行 getter，只有第一次读取 `total.value` 时才计算；
- **缓存**：依赖没有变化时，重复读取 `total.value` 直接返回缓存结果，getter 不会再次执行；
- **自动追踪**：getter 中读取的响应式数据会被记录为依赖，任一依赖变化后，下次读取会重新计算。

```tsx
console.log(total.value) // 20，首次读取，执行 getter
console.log(total.value) // 20，命中缓存

price.value = 20
console.log(total.value) // 40，依赖变化后重新计算
```

::: tip 值未变化不会继续传播
如果依赖变化后重新计算的结果与上一次相同（用 `Object.is` 比较），computed 不会继续触发依赖它的下游 effect。
:::

`computed` 可以链式依赖另一个 `computed`，依赖关系会自动串联：

```tsx
const base = ref(1)
const double = computed(() => base.value * 2)
const quadruple = computed(() => double.value * 2)

console.log(quadruple.value) // 4
base.value = 5
console.log(quadruple.value) // 20
```

getter 还可以接收上一次的计算结果作为可选参数：

```tsx
const history = computed<number[]>((previous) => [
  ...(previous ?? []),
  base.value,
])
```

## 可写计算属性

`computed` 同样支持 `{ get, set }` 选项，此时返回可写的 `WritableComputedRef`：读取走 `get`，赋值走 `set`。常见做法是在 `set` 中把新值写回底层状态，再由 `get` 重新计算。

```tsx
import { ref, computed } from 'actview'

const firstName = ref('张')
const lastName = ref('三')

const fullName = computed({
  get: () => `${firstName.value} ${lastName.value}`,
  set: (value) => {
    // 拆分后写回底层 ref，get 会自动重新计算
    const [first = '', last = ''] = value.split(' ')
    firstName.value = first
    lastName.value = last
  },
})

console.log(fullName.value) // 张 三
fullName.value = '李 四'
console.log(firstName.value, lastName.value) // 李 四
```

另一个常见场景是单位换算：

```tsx
const celsius = ref(20)

const fahrenheit = computed({
  get: () => Math.round((celsius.value * 9) / 5 + 32),
  set: (value) => {
    celsius.value = Number.isNaN(value) ? 0 : ((value - 32) * 5) / 9
  },
})
```

::: warning 只读 computed
只传入 getter 时，computed 是只读的。给 `.value` 赋值会在开发环境下输出警告并被忽略，不会抛错。`set` 中修改的响应式数据会正常触发后续更新。
:::

computed 的 getter 应保持纯计算：不要在里面发请求、修改状态或执行其他副作用。那类工作交给 `watch` 或事件回调。

## 在组件中使用

计算属性适合把渲染中的派生数据抽出来，保持 JSX 简洁：

```tsx
import { reactive, computed } from 'actview'

export function Cart() {
  const items = reactive([
    { name: '苹果', price: 5, count: 3 },
    { name: '香蕉', price: 3, count: 2 },
  ])

  const total = computed(() =>
    items.reduce((sum, item) => sum + item.price * item.count, 0)
  )

  return (
    <div>
      <ul>
        {items.map((item) => (
          <li key={item.name}>
            {item.name} × {item.count}
            <button onClick={() => item.count++}>+</button>
          </li>
        ))}
      </ul>
      <p>合计：{total.value}</p>
    </div>
  )
}
```

render 中读取 `total.value` 时会收集 `items` 的依赖；修改任意商品的 `count` 会触发重新渲染，computed 在依赖变化后惰性重算。

## 计算属性 vs 方法

| 写法 | 每次读取都执行 | 结果缓存 |
| --- | --- | --- |
| `computed(() => ...)` | 否，依赖未变时复用缓存 | 是 |
| 普通函数 `fn()` | 是，每次调用都重新执行 | 否 |

如果某个值不会重复读取，或者你确实希望每次调用都重新计算，直接使用普通函数即可；在渲染中反复使用的派生值通常更适合用 `computed`。

## 计算属性 vs `watch`

- **`computed`**：根据已有状态**派生**新值，关注“计算什么”，结果可以直接用于渲染。
- **`watch`**：观察状态变化后执行**副作用**（请求、日志、手动操作 DOM 等），关注“变化后做什么”。

```tsx
import { ref, computed, watch } from 'actview'

const firstName = ref('张')
const lastName = ref('三')

// 用 computed 派生
const displayName = computed(() => `${firstName.value} ${lastName.value}`)

// 用 watch 处理副作用
watch(displayName, (name) => {
  console.log('姓名变化：', name)
})
```

## 下一步

- [响应式基础](/guide/essentials/reactivity)：`ref` / `reactive` / `watch` / `watchEffect`
- [响应式原理](/guide/in-depth/reactivity-in-depth)：脏标记、缓存与惰性求值的实现
