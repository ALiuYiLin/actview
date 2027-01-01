---
layout: home

hero:
  name: ActView shadcn
  text: 最小验证，已经跑通
  tagline: 以 ActView 原生 JSX、@actview/reka-ui 和可复制主题 CSS 实现 shadcn 风格组件，不引入 Vue 与 Tailwind。
  actions:
    - theme: brand
      text: 查看验证范围
      link: /guide/
    - theme: alt
      text: 打开 Dialog 示例
      link: /components/dialog

features:
  - icon: 🧩
    title: 原生 JSX 组件
    details: Button 与 Dialog 使用无状态函数组件编写，直接运行在 ActView 运行时上。
  - icon: 🪟
    title: 复用 Reka 无头底座
    details: Dialog 的焦点陷阱、Escape 关闭、遮罩、滚动锁和焦点恢复全部来自 @actview/reka-ui。
  - icon: 🎨
    title: 主题即组件样式包
    details: vega、nova、maia、lyra、mira、luma、sera、rhea 八套 style 使用 CSS、SCSS、Less，经 PostCSS 构建为单组件与整套 CSS，不依赖 Tailwind、cn 或 cva。
  - icon: 📦
    title: 复制后归你所有
    details: CLI 把组件 TSX 与本地 CSS 写入项目，随时可以修改；也可以直接导入完整主题 CSS。
---
