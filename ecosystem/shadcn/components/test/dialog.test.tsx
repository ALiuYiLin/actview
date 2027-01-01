import { afterEach, describe, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from '@actview/shadcn'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function DialogExample() {
  const open = ref(false)
  return (
    <div>
      <Button data-testid="open" onClick={() => { open.value = true }}>
        打开
      </Button>
      <Dialog
        open={open.value}
        onOpenChange={(next: boolean) => { open.value = next }}
      >
        <DialogPortal>
          <DialogOverlay data-testid="overlay" />
          <DialogContent data-testid="content" class="custom-dialog">
            <DialogHeader data-testid="header">
              <DialogTitle>发布新版本</DialogTitle>
              <DialogDescription>发布后所有成员都能看到更新。</DialogDescription>
            </DialogHeader>
            <DialogFooter data-testid="footer">
              <Button
                data-testid="close"
                onClick={() => { open.value = false }}
              >
                完成
              </Button>
            </DialogFooter>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  )
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(document.querySelector<HTMLElement>('[data-testid="open"]')!)
  await flush()
}

describe('Dialog', () => {
  it('wraps Reka UI behavior with shadcn slots, classes and ARIA wiring', async () => {
    const user = userEvent.setup()
    mountView(() => <DialogExample />)
    await openDialog(user)

    const content = document.querySelector<HTMLElement>('[data-testid="content"]')!
    const title = content.querySelector('h2')!
    const description = content.querySelector('p')!

    expect(content.getAttribute('role')).toBe('dialog')
    expect(content.getAttribute('aria-modal')).toBe('true')
    expect(content.getAttribute('data-slot')).toBe('dialog-content')
    expect(content.classList.contains('sd-dialog-content')).toBe(true)
    expect(content.classList.contains('custom-dialog')).toBe(true)
    expect(content.getAttribute('aria-labelledby')).toBe(title.id)
    expect(content.getAttribute('aria-describedby')).toBe(description.id)
    expect(document.querySelector('[data-slot="dialog-overlay"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-header"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-footer"]')).not.toBeNull()
  })

  it('closes through controlled state and restores focus to the trigger', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <DialogExample />)
    const trigger = host.querySelector<HTMLElement>('[data-testid="open"]')!
    await openDialog(user)

    await user.click(document.querySelector<HTMLElement>('[data-testid="close"]')!)
    await flush()
    await flush()

    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('closes on Escape', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <DialogExample />)
    const trigger = host.querySelector<HTMLElement>('[data-testid="open"]')!
    await openDialog(user)

    await user.keyboard('{Escape}')
    await flush()
    await flush()

    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })
})
