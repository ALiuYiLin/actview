import type { Theme } from 'vitepress-actview'
import DefaultTheme from 'vitepress-actview/theme'
import {
  configureDemo,
  type DemoModule,
} from '@actview/vitepress-plugin-demo/runtime'

import '@actview/vitepress-plugin-demo/style.css'
import '@actview/vitepress-plugin-mermaid/style.css'
import '@actview/vitepress-plugin-markmap/style.css'

// 注册全站示例组件表；:::demo 只写示例路径，组件表由主题入口提供。
configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true }),
  { dir: 'examples' },
)

const theme: Theme = {
  extends: DefaultTheme,
}

export default theme
