---
description: 待办清单示例：reactive 数组、computed 剩余数量与 keyed 列表渲染。
---

# 待办清单 {#todo-list}

一个可以直接使用的 TODO 清单：添加任务、切换完成状态、删除任务，并实时显示未完成数量。用到 `reactive`、`computed` 和 keyed 列表。

## 在线体验

真实运行的待办清单：

:::demo 添加、勾选完成、删除任务，并实时统计未完成数量
demo/todo-list
:::

## 要点

- `reactive<Todo[]>([...])` 返回响应式数组，`push` / `splice` 等数组方法会触发读取它的渲染更新；
- 剩余数量是 `computed` 派生值，只依赖 `todos`，无需单独维护一个计数器；
- 列表用 `todos.map` 渲染，并为每一项提供稳定的 `key={todo.id}`，让增删时能正确复用节点；
- 受控文本输入用 `value` + `onInput`；复选框用 `checked` + `onChange`（对 `input` 元素，ActView 的 `onChange` 监听 `input` 事件）；
- 表单用 `onSubmit` 提交，并在处理函数里调用 `e.preventDefault()` 阻止页面刷新；回车提交由表单原生行为完成。

## 相关文档

- [列表渲染](../guide/essentials/list)：`map` 与 `key`
- [计算属性](../guide/essentials/computed)：派生数据
- [表单绑定](../guide/essentials/forms)：文本输入、复选框与表单提交
