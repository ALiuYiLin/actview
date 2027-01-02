// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { renderToString } from 'actview'
import {
  ToastDescription,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
  createToastManager,
  useToastManager,
} from '@actview/reka-ui/toast'
import { defineComponent } from 'actview'

describe('Toast SSR', () => {
  it('renders the provider and viewport without browser globals', () => {
    const html = renderToString(
      <ToastProvider label="Notice">
        <ToastRoot duration={0}>
          <ToastTitle>Title</ToastTitle>
          <ToastDescription>Description</ToastDescription>
        </ToastRoot>
        <ToastViewport />
      </ToastProvider>,
    )
    expect(typeof html).toBe('string')
    expect(html).toContain('role="region"')
    expect(html).toContain('Notifications (F8)')
  })

  it('creates and uses a toast manager without a DOM', async () => {
    const manager = createToastManager()
    expect(typeof manager.add({ title: 'Hello' })).toBe('string')
    manager.update('missing', { title: 'Nope' })
    manager.close()
    await expect(
      manager.promise(Promise.resolve('ok'), {
        loading: 'Loading',
        success: (value) => ({ description: value }),
        error: 'Failed',
      }),
    ).resolves.toBe('ok')
  })

  it('renders a provider with a manager and useToastManager without a DOM', () => {
    const manager = createToastManager()
    const List = defineComponent(function List() {
      const api = useToastManager()
      return () => <span>{api.toasts.value.length}</span>
    })
    manager.add({ title: 'Queued before mount' })
    const html = renderToString(
      <ToastProvider toastManager={manager}>
        <List />
        <ToastViewport />
      </ToastProvider>,
    )
    expect(html).toContain('0')
  })
})
