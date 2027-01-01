import { describe, expect, it } from 'vitest'
import { renderToString } from 'actview'
import {
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'
import {
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@actview/reka-ui/dialog'
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'

describe('@actview/reka-ui SSR smoke', () => {
  it('renders a closed Dialog trigger without a content subtree', () => {
    const html = renderToString(
      <DialogRoot>
        <DialogTrigger>Open</DialogTrigger>
        <DialogPortal>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>,
    )
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('role="dialog"')
  })

  it('renders an initially open Dialog with stable ARIA references', () => {
    const html = renderToString(
      <DialogRoot open>
        <DialogTrigger>Open</DialogTrigger>
        <DialogPortal>
          <DialogContent>
            <DialogTitle>SSR title</DialogTitle>
            <DialogDescription>SSR description</DialogDescription>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>,
    )
    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('SSR title')
    expect(html).toMatch(/aria-labelledby="([^"]+)"/)
    expect(html).toMatch(/aria-describedby="([^"]+)"/)
  })

  it('renders Tabs ids and Checkbox form metadata on the server', () => {
    const tabsHtml = renderToString(
      <TabsRoot defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
        </TabsList>
        <TabsContent value="one">One panel</TabsContent>
      </TabsRoot>,
    )
    expect(tabsHtml).toContain('role="tablist"')
    expect(tabsHtml).toContain('role="tab"')
    expect(tabsHtml).toContain('role="tabpanel"')
    expect(tabsHtml).toContain('aria-selected="true"')

    const checkboxHtml = renderToString(
      <CheckboxRoot aria-label="SSR checkbox" name="ssr" value="yes" />,
    )
    expect(checkboxHtml).toContain('role="checkbox"')
    expect(checkboxHtml).toContain('aria-checked="false"')
    expect(checkboxHtml).toContain('type="checkbox"')
    expect(checkboxHtml).toContain('name="ssr"')
  })
})
