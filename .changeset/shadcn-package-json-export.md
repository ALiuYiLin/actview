---
'@actview/shadcn': patch
'@actview/shadcn-cli': patch
---

修复 shadcn CLI 无法解析 `@actview/shadcn` 依赖包、误报 `PACKAGE_NOT_FOUND` 的问题。

- `@actview/shadcn` 的发布清单补充 `"./package.json": "./package.json"` 导出
- CLI 在 `package.json` 子路径不可解析时回退到包入口并向上查找包根目录
- `PACKAGE_NOT_FOUND` 保留底层错误码与消息，便于定位真实原因
