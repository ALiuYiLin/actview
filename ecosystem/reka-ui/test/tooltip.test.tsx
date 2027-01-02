import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from '@actview/reka-ui/tooltip'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

function TooltipExample(props: {
  delay?: number
  disabled?: boolean
  disableHoverableContent?: boolean
  disableClosingTrigger?: boolean
  onUpdate?: (open: boolean) => void
}) {
  return (
    <TooltipProvider
      delayDuration={props.delay ?? 0}
      disableHoverableContent={props.disableHoverableContent}
      disableClosingTrigger={props.disableClosingTrigger}
      disabled={props.disabled}
    >
      <div>
        <button data-testid="outside">Outside</button>
        <TooltipRoot onOpenChange={props.onUpdate}>
          <TooltipTrigger data-testid="trigger">Help</TooltipTrigger>
          <TooltipPortal>
            <TooltipContent data-testid="content">
              <span>Tooltip body</span>
            </TooltipContent>
          </TooltipPortal>
        </TooltipRoot>
      </div>
    </TooltipProvider>
  )
}

describe('Tooltip', () => {
  it('opens on focus, describes the trigger, keeps focus and closes on blur/Escape', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => <TooltipExample onUpdate={updates} />)
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    trigger.focus()
    await flush()
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content).not.toBeNull()
    expect(content.getAttribute('role')).toBe('tooltip')
    expect(content.textContent).toContain('Tooltip body')
    expect(trigger.getAttribute('aria-describedby')).toBe(content.id)
    expect(trigger.getAttribute('data-state')).toBe('instant-open')
    expect(updates).toHaveBeenCalledWith(true)
    expect(document.activeElement).toBe(trigger)

    trigger.blur()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()

    trigger.focus()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    await user.keyboard('{Escape}')
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })

  it('opens on hover after the provider delay and closes after leaving', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <TooltipExample delay={40} />)
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await user.hover(trigger)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
    await wait(60)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    expect(trigger.getAttribute('data-state')).toBe('delayed-open')

    await user.unhover(trigger)
    await wait(220)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })

  it('is hoverable by default when the pointer moves into its content', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <TooltipExample delay={0} />)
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
    await wait(220)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()

    await user.unhover(content)
    await wait(220)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })

  it('closes on trigger click unless disableClosingTrigger is set', async () => {
    const user = userEvent.setup()
    const first = mountView(() => <TooltipExample delay={0} />)
    const firstTrigger = first.host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    firstTrigger.focus()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    await user.click(firstTrigger)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()

    cleanupMounted()
    const second = mountView(() => (
      <TooltipExample delay={0} disableClosingTrigger />
    ))
    const secondTrigger = second.host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    secondTrigger.focus()
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
    await user.click(secondTrigger)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).not.toBeNull()
  })

  it('does not open when disabled at the root/provider', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <TooltipExample disabled />)
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    trigger.focus()
    await user.hover(trigger)
    await flush()
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })
})
