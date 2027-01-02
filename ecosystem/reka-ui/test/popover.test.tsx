import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  PopoverContent,
  PopoverClose,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from '@actview/reka-ui/popover'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function PopoverExample(props: {
  modal?: boolean
  unmountOnHide?: boolean
  forceMount?: boolean
  onUpdate?: (open: boolean) => void
}) {
  return (
    <div>
      <button data-testid="outside">Outside</button>
      <PopoverRoot
        modal={props.modal}
        unmountOnHide={props.unmountOnHide}
        onOpenChange={props.onUpdate}
      >
        <PopoverTrigger data-testid="trigger">Open popover</PopoverTrigger>
        <PopoverPortal>
          <PopoverContent data-testid="content" forceMount={props.forceMount}>
            <button data-testid="first">First action</button>
            <PopoverClose data-testid="close">Close</PopoverClose>
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
    </div>
  )
}

describe('Popover', () => {
  it('opens from the trigger, wires ARIA and focuses the first action', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => <PopoverExample onUpdate={updates} />)
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    await user.click(trigger)
    await flush()
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    const first = content.querySelector<HTMLButtonElement>(
      '[data-testid="first"]',
    )!

    expect(content.getAttribute('role')).toBe('dialog')
    expect(content.getAttribute('aria-labelledby')).toBe(trigger.id)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(trigger.getAttribute('aria-controls')).toBe(content.id)
    expect(document.activeElement).toBe(first)
    expect(updates).toHaveBeenCalledWith(true)
  })

  it('closes on Escape, outside click and PopoverClose, restoring focus only for non-outside closes', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <PopoverExample />)
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!

    await user.click(trigger)
    await flush()
    await user.keyboard('{Escape}')
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    await user.click(trigger)
    await flush()
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="close"]')!,
    )
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    await user.click(trigger)
    await flush()
    const outside = host.querySelector<HTMLButtonElement>(
      '[data-testid="outside"]',
    )!
    await user.click(outside)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(document.activeElement).toBe(outside)
  })

  it('reports refused controlled changes without opening', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    function Controlled() {
      return (
        <PopoverRoot open={false} onOpenChange={updates}>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverPortal>
            <PopoverContent>
              <button>Action</button>
            </PopoverContent>
          </PopoverPortal>
        </PopoverRoot>
      )
    }
    const { host } = mount(Controlled)
    await user.click(host.querySelector<HTMLButtonElement>('button')!)
    await flush()
    expect(updates).toHaveBeenCalledWith(true)
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('traps Tab focus in modal mode and cycles to the last action from the first', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <PopoverExample modal />)
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    await user.click(trigger)
    await flush()
    const first = document.querySelector<HTMLButtonElement>(
      '[data-testid="first"]',
    )!
    const close = document.querySelector<HTMLButtonElement>(
      '[data-testid="close"]',
    )!
    await flush()
    expect(document.activeElement).toBe(first)

    await user.keyboard('{Shift>}{Tab}{/Shift}')
    await flush()
    expect(document.activeElement).toBe(close)
    await user.keyboard('{Tab}')
    await flush()
    expect(document.activeElement).toBe(first)
    expect(document.body.style.pointerEvents).toBe('none')
    expect(document.body.style.overflow).toBe('hidden')
    expect(host.getAttribute('aria-hidden')).toBe('true')
    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.body.style.pointerEvents).toBe('')
    expect(document.body.style.overflow).toBe('')
    expect(host.getAttribute('aria-hidden')).toBeNull()
  })

  it('keeps unmountOnHide=false content hidden and supports forceMount visibility', async () => {
    const user = userEvent.setup()
    const kept = mountView(() => <PopoverExample unmountOnHide={false} />)
    const keptTrigger = kept.host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    let keptContent = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(keptContent).not.toBeNull()
    expect(keptContent.hidden).toBe(true)
    await user.click(keptTrigger)
    await flush()
    keptContent = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(keptContent.hidden).toBe(false)
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="close"]')!,
    )
    await flush()
    await flush()
    keptContent = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(keptContent).not.toBeNull()
    expect(keptContent.hidden).toBe(true)

    cleanupMounted()
    const forced = mountView(() => <PopoverExample forceMount />)
    const forcedTrigger = forced.host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    const forcedContent = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(forcedContent).not.toBeNull()
    expect(forcedContent.hidden).toBe(false)
    expect(forcedContent.getAttribute('data-state')).toBe('closed')
    await user.click(forcedTrigger)
    await flush()
    expect(forcedContent.getAttribute('data-state')).toBe('open')
  })
})
