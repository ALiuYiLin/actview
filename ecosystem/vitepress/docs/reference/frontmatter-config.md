---
title: Frontmatter 配置
---

# Frontmatter 配置

Markdown 文件开头可以用 YAML frontmatter 提供页面元数据：

```md
---
title: 页面标题
description: 页面描述
layout: doc
outline: deep
---

# 页面正文
```

frontmatter 会被解析到页面数据的 `frontmatter` 字段中，同时部分字段由页面管线和默认主题
直接消费。其余字段可以通过 `useData()` 或自定义组件读取。

## 页面与主题字段 {#page-and-theme-fields}

| 字段 | 说明 |
| --- | --- |
| `title` | 页面标题；未提供时从一级标题推断 |
| `titleTemplate` | 标题模板 |
| `description` | 页面描述；未提供时从 `head` 描述或正文推断 |
| `lastUpdated` | 是否显示/收集最后更新时间 |
| `head` | 页面级头部标签 |
| `layout` | 布局类型：`doc`、`page`、`home` 或自定义布局 |
| `sidebar` | 是否为当前页面显示侧边栏；`false` 可关闭 |
| `aside` | 文档右侧栏配置；`false`、`true` 或 `'left'` |
| `outline` | 大纲级别或关闭大纲 |
| `editLink` | 是否显示编辑链接；`false` 可关闭 |
| `footer` | 是否显示页脚；`false` 可关闭 |
| `navbar` | 是否显示导航栏；`false` 可关闭 |
| `prev` / `next` | 上一页/下一页链接或开关 |
| `pageClass` | 页面根节点附加的 class |
| `dir` | 页面文字方向，默认继承站点语言 |
| `markdownStyles` | 首页是否启用 Markdown 内容容器样式 |

## 在 Markdown 中读取 {#reading-in-markdown}

```md
<script setup>
import { useData } from '@actview/vitepress'

const { page, frontmatter } = useData()
</script>

标题：<>{page.value.title}</>
```

当前实现不会对 `{{ $frontmatter.xxx }}` 这类 Vue 插值进行求值；请通过 ActView 表达式读取
`frontmatter.value`。
