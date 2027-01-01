# @actview/shared

ActView 各包共享的通用工具函数，零依赖、无副作用。

首批函数按 Vue `@vue/shared`（3.5.39）的实现移植，仅包含仓库实际使用的子集。
Copyright (c) 2018-present, Yuxi (Evan) You and Vue contributors，MIT License。

另包含 HTML 属性名映射与属性/样式规范化工具（`attr-map.ts` / `attr-utils.ts`），
供 `@actview/runtime-dom` 与 `@actview/server-renderer` 共用，确保浏览器端与 SSR
输出采用同一套属性规则。
