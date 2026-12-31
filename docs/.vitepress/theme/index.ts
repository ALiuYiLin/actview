import type { Theme } from '@actview/vitepress'
import DefaultTheme from '@actview/vitepress/theme'
import {
  configureDemo,
  type DemoModule,
} from '@actview/vitepress-plugin-demo/runtime'

import '@actview/vitepress-plugin-demo/style.css'
import '@actview/vitepress-plugin-mermaid/style.css'
import '@actview/vitepress-plugin-markmap/style.css'

// 注册全站实时示例组件；:::demo 只写示例路径。
configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true }),
  { dir: 'examples' },
)

const theme: Theme = {
  extends: DefaultTheme,
}

export default theme
