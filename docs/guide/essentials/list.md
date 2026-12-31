---
description: 用 map 与 key 渲染列表，理解 ActView 的 keyed diff 与数组更新方式。
---

# 列表渲染 {#list}

ActView 没有 `v-for`，列表渲染使用 `Array.map` 加 JSX 表达式。

## 用 `map` 渲染列表

```tsx
import { reactive } from 'actview'

export function TodoList() {
  const todos = reactive([
    { id: 1, text: '学习 ActView' },
    { id: 2, text: '写文档' },
    { id: 3, text: '发布' },
  ])

  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  )
}
```

::: warning 为列表项提供稳定的 `key`
`key` 用于在 diff 时识别哪个节点被移动、复用或卸载。没有稳定 `key` 时，插入或删除中间项容易导致节点复用错位（例如输入框内容串位）。请使用稳定且唯一的标识（如 `id`），避免使用数组索引。

`key` 写在 `map` 返回的最外层节点上；如果列表项是组件，则写在组件标签上：

```tsx
{todos.map((todo) => (
  <TodoItem key={todo.id} todo={todo} />
))}
```

:::

## 修改列表

ActView 对数组的 `push` / `pop` / `shift` / `unshift` / `splice` / `sort` / `reverse` 做了插桩，调用即可触发更新：

```tsx
import { reactive } from 'actview'

export function TodoApp() {
  const todos = reactive([{ id: 1, text: '学习 ActView', done: false }])
  let nextId = 2

  function addTodo() {
    const id = nextId++
    todos.push({ id, text: `任务 ${id}`, done: false })
  }

  return (
    <div>
      <button onClick={addTodo}>添加任务</button>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.done}
              onChange={(e) => (todo.done = e.target.checked)}
            />
            {todo.text}
          </li>
        ))}
      </ul>
    </div>
  )
}
```

### 替换整个数组

给数组整体赋一个新引用同样会触发更新：

```tsx
// ref 中的数组
todos.value = todos.value.filter((todo) => !todo.done)

// reactive 对象中的数组属性
state.todos = state.todos.filter((todo) => !todo.done)
```

配合 `filter` / `slice` 等方法可以生成新数组，而不必逐个修改原数组。

## 多层嵌套列表

嵌套 `map` 即可，每一层都应为列表项提供 `key`：

```tsx
{groups.map((group) => (
  <section key={group.id}>
    <h3>{group.title}</h3>
    <ul>
      {group.items.map((item) => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  </section>
))}
```

## 与 `computed` 结合：过滤后的列表

```tsx
import { ref, reactive, computed } from 'actview'

export function FilteredList() {
  const keyword = ref('')
  const items = reactive(['ActView', 'VitePress', 'JavaScript', 'TypeScript'])

  const filtered = computed(() =>
    items.filter((item) =>
      item.toLowerCase().includes(keyword.value.toLowerCase())
    )
  )

  return (
    <div>
      <input
        value={keyword.value}
        onChange={(e) => (keyword.value = e.target.value)}
        placeholder="搜索…"
      />
      <ul>
        {filtered.value.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}
```

`filtered` 是只读 computed；render 中读取 `filtered.value` 会收集 `items` 和 `keyword` 的依赖，输入或数组变化后列表会自动更新。

## 下一步

- [条件渲染](/guide/essentials/conditional)：`&&`、三元表达式与分支
- [事件处理](/guide/essentials/event-handling)：为列表项绑定交互
- [渲染机制](/guide/in-depth/rendering-mechanism)：keyed diff 的实现原理
