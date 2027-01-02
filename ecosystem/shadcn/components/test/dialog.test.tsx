import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import {
  Button,
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '@actview/shadcn'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function DialogExample() {
  const open = ref(false)
  return (
    <div>
      <Button
        data-testid="open"
        onClick={() => {
          open.value = true
        }}
      >
        打开
      </Button>
      <Dialog
        open={open.value}
        onOpenChange={(next: boolean) => {
          open.value = next
        }}
      >
        <DialogPortal>
          <DialogOverlay data-testid="overlay" />
          <DialogContent data-testid="content" class="custom-dialog">
            <DialogHeader data-testid="header">
              <DialogTitle>发布新版本</DialogTitle>
              <DialogDescription>
                发布后所有成员都能看到更新。
              </DialogDescription>
            </DialogHeader>
            <DialogFooter data-testid="footer">
              <Button
                data-testid="close"
                onClick={() => {
                  open.value = false
                }}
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

    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    const title = content.querySelector('h2')!
    const description = content.querySelector('p')!

    expect(content.getAttribute('role')).toBe('dialog')
    expect(content.getAttribute('aria-modal')).toBe('true')
    expect(content.getAttribute('data-slot')).toBe('dialog-content')
    expect(content.classList.contains('sd-dialog-content')).toBe(true)
    expect(content.classList.contains('custom-dialog')).toBe(true)
    expect(content.getAttribute('aria-labelledby')).toBe(title.id)
    expect(content.getAttribute('aria-describedby')).toBe(description.id)
    expect(
      document.querySelector('[data-slot="dialog-overlay"]'),
    ).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-header"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-footer"]')).not.toBeNull()
  })

  it('closes through controlled state and restores focus to the trigger', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <DialogExample />)
    const trigger = host.querySelector<HTMLElement>('[data-testid="open"]')!
    await openDialog(user)

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="close"]')!,
    )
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

  it('wraps DialogTrigger and DialogClose with theme slots', async () => {
    const user = userEvent.setup()
    function TriggerExample() {
      const open = ref(false)
      return (
        <Dialog
          open={open.value}
          onOpenChange={(next: boolean) => {
            open.value = next
          }}
        >
          <DialogTrigger data-testid="dialog-trigger">打开对话框</DialogTrigger>
          <DialogPortal>
            <DialogContent>
              <DialogTitle>标题</DialogTitle>
              <DialogClose data-testid="dialog-close">关闭</DialogClose>
            </DialogContent>
          </DialogPortal>
        </Dialog>
      )
    }

    const { host } = mountView(() => <TriggerExample />)
    const trigger = host.querySelector<HTMLElement>(
      '[data-testid="dialog-trigger"]',
    )!
    expect(trigger.classList.contains('sd-dialog-trigger')).toBe(true)
    expect(trigger.getAttribute('data-slot')).toBe('dialog-trigger')

    await user.click(trigger)
    await flush()
    const close = document.querySelector<HTMLElement>(
      '[data-testid="dialog-close"]',
    )!
    expect(close.classList.contains('sd-dialog-close')).toBe(true)
    expect(close.getAttribute('data-slot')).toBe('dialog-close')

    await user.click(close)
    await flush()
    await flush()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('supports asChild composition with a custom Button', async () => {
    const user = userEvent.setup()
    const buttonClick = vi.fn()
    const { host } = mountView(() => (
      <Dialog>
        <DialogTrigger asChild>
          <Button
            data-testid="as-child-button"
            class="custom-trigger"
            onClick={buttonClick}
          >
            打开
          </Button>
        </DialogTrigger>
        <DialogPortal>
          <DialogContent>
            <DialogTitle>标题</DialogTitle>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    ))
    const trigger = host.querySelector<HTMLElement>(
      '[data-testid="as-child-button"]',
    )!
    expect(trigger).not.toBeNull()
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(trigger.classList.contains('sd-button')).toBe(true)
    expect(trigger.classList.contains('sd-dialog-trigger')).toBe(true)
    expect(trigger.classList.contains('custom-trigger')).toBe(true)

    await user.click(trigger)
    await flush()
    expect(buttonClick).toHaveBeenCalledTimes(1)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
  })
})
