# @actview/shadcn-cli

命令行入口名为 `shadcn-actview`，用于把组件和相关样式复制到用户项目中。

```bash
npx shadcn-actview add button
npx shadcn-actview add dialog --theme lyra
```

默认主题为 `luma`，可用主题由 `@actview/shadcn-theme` 的构建产物提供。执行后生成：

```text
components/button.tsx       # import './button.css'
components/button.css       # 当前主题的 button 样式，可自行修改
components/theme.css        # 当前主题 tokens，已存在时不覆盖
```

`button.css` 从主题包的单组件构建产物复制，并在开头引用 `./theme.css`。`--force` 可覆盖已有组件文件。

CLI 不修改 `package.json`，只负责复制和提示。用户需要自行安装输出中列出的依赖。
