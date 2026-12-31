---
title: Markdown
---

# Markdown

支持 VitePress 风格的基础 Markdown 与常用扩展。

## 容器

::: tip 提示
这是 tip 容器。
:::

::: warning 注意
这是 warning 容器。
:::

## 代码块

```ts
import { ref } from 'actview'

const count = ref(0)
```

## GitHub Alerts

> [!WARNING]
> 代码块支持按语言高亮和行号标记。

## 基础语法

支持**加粗**、*斜体*、~~删除线~~、`行内代码` 和表格。

| 能力 | 状态 |
| --- | --- |
| Markdown | 支持 |
| ActView 页面 | 支持 |

## ActView 组件

在 Markdown 中用 `<script setup>` 导入组件，然后像 JSX 一样使用：

```md
<script setup>
import Counter from './Counter'
</script>

# 组件示例

<Counter label="点击次数" />
```

`import` 会被提升到页面模块顶层，组件标签及其属性、children 保持为 JSX，
不会被拆成普通 Markdown 或 HTML token。

需要写事件、表达式等显式 JSX 时，使用 `:::actview` 原始区域：

```md
:::actview
<button onClick={() => count.value++}>
  当前值：{count.value}
</button>
:::
```

普通小写 HTML 仍按 HTML 处理，正文中的裸 `{…}` 保持字面文本。
