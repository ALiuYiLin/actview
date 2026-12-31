---
description: 基于 Git 提交历史在 ActView VitePress 页面上显示最后更新时间。
---

# 最后更新于 {#last-updated}

启用 `lastUpdated` 后，默认主题会在页面底部显示每个 Markdown 文件最近一次 Git 提交的时间。
必须把 Markdown 文件提交到 Git 仓库才能看到时间。

::: tip
实现上会读取每个文件最近一次提交的时间戳。如果所有页面显示相同时间，可能是 CI 环境使用了
浅克隆。GitHub Actions 可以在 checkout 步骤设置：

```yaml{4}
- name: Checkout
  uses: actions/checkout@v5
  with:
    fetch-depth: 0
```

其他 CI 平台也有类似的完整历史配置。
:::

## 站点级配置 {#site-level-config}

```ts
export default {
  lastUpdated: true
}
```

## frontmatter 配置 {#frontmatter-config}

可以在 frontmatter 上单独关闭某个页面的最后更新：

```yaml
---
lastUpdated: false
---
```

主题级文案和时间格式见[默认主题配置：最后更新时间](./default-theme-config#lastupdated)。
