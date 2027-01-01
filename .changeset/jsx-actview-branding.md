---
'@actview/jsx': major
---

清理 React 品牌兼容并统一 ActView JSX 运行时类型。

- **破坏性变更**：移除 `REACT_ELEMENT_TYPE` / `REACT_FRAGMENT_TYPE` 导出，改为 `ACTVIEW_ELEMENT_TYPE`（`Symbol.for('actview.element')`）与 `ACTVIEW_FRAGMENT_TYPE`（`Symbol.for('actview.fragment')`）
- 分离组件相关类型并整理 types 目录，新增 `ComponentFunction` / `ComponentTag` 等公共类型
- 构建产物入口同步更新，`exports` 指向新的 runtime 目录
