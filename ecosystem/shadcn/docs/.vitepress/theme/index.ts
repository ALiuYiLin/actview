import type { Theme } from '@actview/vitepress'
import DefaultTheme from '@actview/vitepress/theme'
import {
  configureDemo,
  type DemoModule,
} from '@actview/vitepress-plugin-demo/runtime'
import '@actview/shadcn/theme.css'
import '@actview/vitepress-plugin-demo/style.css'

configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', {
    eager: true,
  }),
  { dir: 'examples' },
)

const theme: Theme = {
  extends: DefaultTheme,
}

export default theme
