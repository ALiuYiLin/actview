import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  HoverCardContent,
  HoverCardPortal,
  HoverCardRoot,
  HoverCardTrigger,
} from '@actview/reka-ui/hover-card'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

function HoverCardExample(props: {
  openDelay?: number
  closeDelay?: number
  onUpdate?: (open: boolean) => void
}) {
  return (
    <div>
      <button data-testid="outside">Outside</button>
      <HoverCardRoot
        openDelay={props.openDelay ?? 20}
        closeDelay={props.closeDelay ?? 20}
        onOpenChange={props.onUpdate}
      >
        <HoverCardTrigger href="#profile" data-testid="trigger">
          Profile
        </HoverCardTrigger>
        <HoverCardPortal>
          <HoverCardContent data-testid="content">
            <a href="#details" data-testid="details">
              Details
            </a>
            <p>Ada Lovelace</p>
          </HoverCardContent>
        </HoverCardPortal>
      </HoverCardRoot>
    </div>
  )
}

describe('HoverCard', () => {
  it('opens after the hover delay and does not move focus into the card', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <HoverCardExample openDelay={40} onUpdate={updates} />
    ))
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!

    await user.hover(trigger)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    await wait(60)
    await flush()
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content).not.toBeNull()
    expect(trigger.getAttribute('data-state')).toBe('open')
    expect(updates).toHaveBeenCalledWith(true)
    expect(document.activeElement).not.toBe(content)
    expect(
      content
        .querySelector('[data-testid="details"]')
        ?.getAttribute('tabindex'),
    ).toBe('-1')
  })

  it('keeps the card open when the pointer moves from trigger to content, then closes after leaving', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <HoverCardExample openDelay={0} closeDelay={30} />
    ))
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await user.hover(trigger)
    await flush()
    await flush()
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content).not.toBeNull()

    await user.unhover(trigger)
    await user.hover(content)
    await wait(60)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()

    await user.unhover(content)
    await wait(70)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    expect(trigger.getAttribute('data-state')).toBe('closed')
  })

  it('closes on Escape and outside pointer interaction', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <HoverCardExample openDelay={0} closeDelay={30} />
    ))
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await user.hover(trigger)
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    await user.keyboard('{Escape}')
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()

    await user.unhover(trigger)
    await flush()
    await user.hover(trigger)
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="outside"]')!,
    )
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })

  it('reports refused controlled open requests', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    function Controlled() {
      return (
        <div>
          <HoverCardRoot open={false} openDelay={0} onOpenChange={updates}>
            <HoverCardTrigger href="#profile">Profile</HoverCardTrigger>
            <HoverCardContent data-testid="content">
              Controlled
            </HoverCardContent>
          </HoverCardRoot>
        </div>
      )
    }
    const { host } = mount(Controlled)
    await user.hover(host.querySelector('a')!)
    await flush()
    await flush()
    expect(updates).toHaveBeenCalledWith(true)
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })

  it('opens from keyboard focus and closes on blur after the close delay', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <HoverCardExample openDelay={20} closeDelay={20} />
    ))
    const trigger = host.querySelector<HTMLAnchorElement>(
      '[data-testid="trigger"]',
    )!
    trigger.focus()
    await wait(40)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    expect(trigger.getAttribute('data-state')).toBe('open')

    trigger.blur()
    await wait(40)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })
})
