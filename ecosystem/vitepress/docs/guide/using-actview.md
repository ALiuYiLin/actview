---
description: 在 Markdown 中使用 ActView 组件、JSX、页面状态和 :::actview 原始区域。
outline: deep
---

<script setup>
import { ref } from 'actview'
import { useData } from '@actview/vitepress'
import { VPBadge } from '@actview/vitepress/theme'
import Counter from '../.vitepress/components/Counter'

const count = ref(0)
const { page } = useData()
</script>

# 在 Markdown 中使用 ActView {#using-actview-in-markdown}

每个 Markdown 文件都会被编译成一个 ActView 页面组件。可以在正文里写 JSX、导入组件，
或者在页面的 `<script>` / `<script setup>` 里定义状态和组件。

::: tip 正文里的花括号是字面量
Markdown 正文里的 `{…}` 和 `{{…}}` 都不会被求值。要输出动态内容，使用 `<>` Fragment、
ActView 组件标签，或 `:::actview` 区域。
:::

## 动态表达式 {#expressions}

正文里的 `{…}` 会原样显示。要输出动态值，使用带动态内容的 Fragment：

**输入**

```md
{1 + 1} 会显示成字面文本

<>{1 + 1}</> 会求值成 2
```

**输出**

这段文字里的 {1 + 1} 会原样显示。

`<>{1 + 1}</>` 会求值成：<>{1 + 1}</>

Fragment 可以放在句子中间，也可以包含多行 JSX：

```md
当前计数：<>{count.value}</>

<>
  <ul>
    {items.map((item) => (
      <li key={item.id}>{item.name}</li>
    ))}
  </ul>
</>
```

::: warning 表达式结果
Fragment 里建议放字符串、数字、元素或数组。页面状态是 ActView 的 `ref`，在 JSX 中读取
时使用 `.value`，例如 `{count.value}`。
:::

## `<script>` 与页面状态 {#script}

`<script>` 和 `<script setup>` 需要放在 frontmatter 之后。两份脚本会被一起提取，并按下面的
规则拆分：

- `import` 提升到页面模块顶层。
- 具名导出（`export function`、`export const` 等）保留在模块顶层。
- 其余语句放入页面组件的 `setup()`，与 render 中的 JSX 共享作用域。
- 多个脚本块会合并，重复 import 会去重。
- 用户写的 `export default` 会被忽略并注释，页面默认组件由编译器生成。

下面的按钮使用页面 setup 中的 `count`：

```md
<script setup>
import { ref } from 'actview'

const count = ref(0)
</script>

:::actview
<button onClick={() => count.value++}>计数：{count.value}</button>
:::
```

实际效果：

:::actview
<button
  style="border: 1px solid var(--vp-c-brand-1); border-radius: 8px; padding: 4px 14px; cursor: pointer;"
  onClick={() => count.value++}
>
  页面计数：{count.value}
</button>
:::

## 使用组件 {#using-components}

在页面脚本中导入 `.tsx` 组件，然后像 JSX 一样使用。组件名使用 `PascalCase`，并且需要显式
导入或声明：

```md
<script setup>
import Counter from '../.vitepress/components/Counter'
</script>

<Counter label="组件计数" />
```

实际效果：

<Counter label="组件计数" />

当前只把首字母大写的标签作为 ActView 组件处理。没有导入的大写组件会降级为文本并产生
warning，不会生成未定义引用。普通小写 HTML 仍按 HTML 处理。

### 使用默认主题组件 {#theme-components}

默认主题导出的组件需要显式导入，例如从 `@actview/vitepress/theme` 导入 `VPBadge`：

```md
<script setup>
import { VPBadge } from '@actview/vitepress/theme'
</script>

<VPBadge type="tip" text="new" />
```

实际效果：<VPBadge type="tip" text="new" />

目前没有全局组件自动注册。需要跨页面复用的组件，可以在各页面显式导入，或放到主题
`Layout` 中使用。

## 读取页面数据：`useData` {#using-data}

`useData` 从 `@actview/vitepress` 导入，返回 `page`、`frontmatter`、`site`、`theme` 等 ref：

```md
<script setup>
import { useData } from '@actview/vitepress'

const { page } = useData()
</script>

当前页面：<>{page.value.title}</>
```

实际效果：当前页面：<>{page.value.title}</>

## `:::actview` 原始 JSX 区域 {#actview}

`:::actview` 是显式的原始 JSX 区域。区域内容不会参与 Markdown 行内解析，适合写事件、
表达式、children 和多行 JSX：

```md
:::actview
<ul>
  {items.map((item) => (
    <li key={item.id}>{item.name}</li>
  ))}
</ul>
:::
```

`:::actview` 不会被包进 `<p>`，也不会生成普通 Markdown token。普通小写 HTML 和正文中的
裸 `{…}` 不会自动进入这个区域。

## 代码块与行内代码 {#code-blocks}

代码块和行内代码中的标签、花括号都是字面内容，不会被当作 JSX 执行，也不需要额外转义：

````md
```tsx
<Counter value={count.value} />
```
````

## ActView 与 Vue 的差异 {#differences-from-vue}

当前页面编译目标是 ActView TSX，不是 Vue SFC。以下 Vue 写法暂不支持：

- `{{ expression }}` 插值：会按字面文本显示。
- `v-if`、`v-for`、`v-model` 等 Vue 指令。
- `:prop`、`@click` 等 Vue 模板绑定；请使用 JSX 的 `prop={...}`、`onClick={...}`。
- Markdown 页面中的 `<style scoped>` / `<style module>`：当前只会被 `plugin-sfc` 提取，
  不会注入页面；页面样式请放到主题组件或全局主题 CSS。
- Vue SFC 组件与全局组件自动注册。Markdown 中请显式导入 ActView TSX 组件。
- `<script client>` 当前只会被提取并注释保留，不会执行。

需要交互、表达式和事件时，优先使用 ActView 组件和 `:::actview`。

## 常见问题 {#troubleshooting}

| 现象 | 原因 / 解决 |
| --- | --- |
| 标签被显示成文本 | 组件名不是 `PascalCase`，或组件没有导入；也可能写在了普通 HTML 或代码块中 |
| 页面里直接写 `{count.value}` 没有变化 | 正文中的花括号是字面量，请改用 `<>{count.value}</>` 或 `:::actview` |
| 样式没有生效 | Markdown 页面内的 `<style>` 当前不会注入；把样式放到主题组件或主题 CSS |
| `export default` 没生效 | 页面默认组件由编译器生成；页面代码使用具名导出或页面作用域声明 |
