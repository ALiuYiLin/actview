import DefaultTheme from '@actview/vitepress/theme'
import { DocsPresetSettings } from './components/DocsPresetSettings'

const DefaultLayout = DefaultTheme.Layout

export function Layout(props: Record<string, any> = {}) {
  return (
    <DefaultLayout
      {...props}
      navBarContentAfter={<DocsPresetSettings />}
    />
  )
}
