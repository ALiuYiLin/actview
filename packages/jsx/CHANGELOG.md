# @actview/jsx

## 2.0.0

### Major Changes

- 8da6a41: 清理 React 品牌兼容并统一 ActView JSX 运行时类型。
  
  - **破坏性变更**：移除 `REACT_ELEMENT_TYPE` / `REACT_FRAGMENT_TYPE` 导出，改为 `ACTVIEW_ELEMENT_TYPE`（`Symbol.for('actview.element')`）与 `ACTVIEW_FRAGMENT_TYPE`（`Symbol.for('actview.fragment')`）
  - 分离组件相关类型并整理 types 目录，新增 `ComponentFunction` / `ComponentTag` 等公共类型
  - 构建产物入口同步更新，`exports` 指向新的 runtime 目录

## 1.1.1

### Patch Changes

- c23c9c2: 更新 npm 包元数据中的 GitHub 仓库地址。
  
  仓库已从个人账号迁移到 `actview` 组织：重新发布后，各包 `package.json` 的
  `repository.url` 变为 `https://github.com/actview/actview`（原为
  `ALiuYiLin/actview`），同时 npm provenance 也会指向新仓库。
  
  本次发布只包含元数据/仓库地址修正，无 API 变更。
