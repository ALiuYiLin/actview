// exports in this file are exposed to themes and md files via '@actview/vitepress'
// so the user can do `import { useRoute, useData } from '@actview/vitepress'`

// generic types
export type { VitePressData } from './shared'
export type { Route, Router } from './app/router'

// theme types
export type { EnhanceAppContext, Theme } from './app/theme'

// shared types
export type {
  HeadConfig,
  Header,
  InjectionKey,
  PageData,
  Ref,
  SiteData
} from '../../types/shared'

// composables
export { dataSymbol, useData } from './app/data'
export { useRoute, useRouter } from './app/router'

// utilities
export {
  _escapeHtml,
  defineClientComponent,
  inBrowser,
  onContentUpdated,
  withBase
} from './app/utils'

// components
export { Content } from './app/components/Content'
export { ClientOnly } from './app/components/ClientOnly'

// 内置组件：把子树渲染到任意 DOM 位置（to 为选择器或 Element，
// 目标需先于挂载存在；缺失时跳过渲染并告警）
export { Teleport } from 'actview'
