import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from '@actview/reka-ui/collapsible'
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from '@actview/reka-ui/accordion'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function BasicCollapsible(props: {
  unmountOnHide?: boolean
  disabled?: boolean
}) {
  return (
    <CollapsibleRoot
      unmountOnHide={props.unmountOnHide}
      disabled={props.disabled}
    >
      <CollapsibleTrigger>Toggle details</CollapsibleTrigger>
      <CollapsibleContent id="collapsible-panel">
        Hidden details
      </CollapsibleContent>
    </CollapsibleRoot>
  )
}

describe('Collapsible', () => {
  it('toggles, links trigger and content ids, and unmounts closed content', async () => {
    const user = userEvent.setup()
    const { host } = mount(BasicCollapsible)
    await flush()
    const trigger = host.querySelector<HTMLButtonElement>('button')!

    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(trigger.getAttribute('aria-controls')).toBe('collapsible-panel')
    expect(trigger.getAttribute('data-state')).toBe('closed')
    expect(host.querySelector('#collapsible-panel')).toBeNull()

    await user.click(trigger)
    await flush()
    const content = host.querySelector<HTMLElement>('#collapsible-panel')!
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(content.getAttribute('data-state')).toBe('open')
    expect(content.textContent).toBe('Hidden details')
    expect(content.hidden).toBe(false)

    await user.click(trigger)
    await flush()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(host.querySelector('#collapsible-panel')).toBeNull()
  })

  it('keeps closed content mounted and hidden when unmountOnHide is false', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <BasicCollapsible unmountOnHide={false} />)
    const trigger = host.querySelector<HTMLButtonElement>('button')!
    const content = host.querySelector<HTMLElement>('#collapsible-panel')!

    expect(content.hidden).toBe(true)
    expect(content.getAttribute('data-state')).toBe('closed')

    await user.click(trigger)
    await flush()
    expect(content.hidden).toBe(false)
    expect(content.getAttribute('data-state')).toBe('open')

    await user.click(trigger)
    await flush()
    expect(host.querySelector('#collapsible-panel')).toBe(content)
    expect(content.hidden).toBe(true)
  })

  it('blocks disabled triggers and keeps consumer click handlers on enabled ones', async () => {
    const user = userEvent.setup()
    const clicks = vi.fn()
    function DisabledApp() {
      return (
        <CollapsibleRoot disabled>
          <CollapsibleTrigger onClick={clicks}>Disabled</CollapsibleTrigger>
        </CollapsibleRoot>
      )
    }
    const disabled = mount(DisabledApp)
    const disabledTrigger =
      disabled.host.querySelector<HTMLButtonElement>('button')!
    await user.click(disabledTrigger)
    expect(disabledTrigger.disabled).toBe(true)
    expect(disabledTrigger.getAttribute('data-disabled')).toBe('')
    expect(clicks).not.toHaveBeenCalled()

    function EnabledApp() {
      return (
        <CollapsibleRoot>
          <CollapsibleTrigger onClick={clicks}>Enabled</CollapsibleTrigger>
          <CollapsibleContent>Panel</CollapsibleContent>
        </CollapsibleRoot>
      )
    }
    const enabled = mount(EnabledApp)
    const enabledTrigger =
      enabled.host.querySelector<HTMLButtonElement>('button')!
    await user.click(enabledTrigger)
    await flush()
    expect(clicks).toHaveBeenCalledTimes(1)
    expect(enabledTrigger.getAttribute('aria-expanded')).toBe('true')
  })

  it('reports refused controlled changes without mirroring them locally', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function App() {
      return (
        <CollapsibleRoot open={false} onOpenChange={changes}>
          <CollapsibleTrigger>Open</CollapsibleTrigger>
          <CollapsibleContent forceMount>Controlled</CollapsibleContent>
        </CollapsibleRoot>
      )
    }
    const { host } = mount(App)
    const trigger = host.querySelector<HTMLButtonElement>('button')!
    await user.click(trigger)
    await flush()
    expect(changes).toHaveBeenCalledWith(true)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(host.querySelector('[data-state="open"]')).toBeNull()
  })

  it('exposes open state through function children and forceMount', async () => {
    const user = userEvent.setup()
    function App() {
      return (
        <CollapsibleRoot>
          {({ open }) => (
            <>
              <CollapsibleTrigger>
                {open ? 'Open' : 'Closed'}
              </CollapsibleTrigger>
              <CollapsibleContent forceMount>
                <span data-testid="forced">Forced content</span>
              </CollapsibleContent>
            </>
          )}
        </CollapsibleRoot>
      )
    }
    const { host } = mount(App)
    const trigger = host.querySelector<HTMLButtonElement>('button')!
    expect(host.querySelector('[data-testid="forced"]')).not.toBeNull()
    expect(
      host.querySelector('[data-testid="forced"]')!.parentElement!.hidden,
    ).toBe(false)
    expect(trigger.textContent).toBe('Closed')

    await user.click(trigger)
    await flush()
    expect(trigger.textContent).toBe('Open')
    expect(
      host
        .querySelector('[data-testid="forced"]')!
        .parentElement!.getAttribute('data-state'),
    ).toBe('open')
  })
})

function AccordionExample(props: {
  type: 'single' | 'multiple'
  collapsible?: boolean
  defaultValue?: string | string[]
  unmountOnHide?: boolean
}) {
  return (
    <AccordionRoot
      type={props.type}
      collapsible={props.collapsible}
      defaultValue={props.defaultValue}
      unmountOnHide={props.unmountOnHide}
    >
      {({ modelValue }) => (
        <>
          <span data-testid="value">{JSON.stringify(modelValue)}</span>
          <AccordionItem value="a">
            <AccordionHeader>
              <AccordionTrigger>Section A</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent id="panel-a">Content A</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b" disabled>
            <AccordionHeader>
              <AccordionTrigger>Section B</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Content B</AccordionContent>
          </AccordionItem>
          <AccordionItem value="c">
            <AccordionHeader>
              <AccordionTrigger>Section C</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Content C</AccordionContent>
          </AccordionItem>
        </>
      )}
    </AccordionRoot>
  )
}

describe('Accordion', () => {
  it('opens one item at a time in single mode and respects collapsible', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <AccordionExample type="single" />)
    const triggers = Array.from(
      host.querySelectorAll<HTMLButtonElement>('button'),
    )
    const [first, , third] = triggers

    await user.click(first)
    await flush()
    expect(first.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector('#panel-a')?.textContent).toBe('Content A')
    expect(host.querySelector<HTMLElement>('#panel-a')?.hidden).toBe(false)

    await user.click(first)
    await flush()
    expect(first.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector('#panel-a')).not.toBeNull()

    await user.click(third)
    await flush()
    expect(first.getAttribute('aria-expanded')).toBe('false')
    expect(third.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector('#panel-a')).toBeNull()
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe('"c"')
  })

  it('allows closing the open single item when collapsible is true', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <AccordionExample type="single" collapsible defaultValue="a" />
    ))
    const first = host.querySelector<HTMLButtonElement>('button')!
    expect(first.getAttribute('aria-expanded')).toBe('true')
    await user.click(first)
    await flush()
    expect(first.getAttribute('aria-expanded')).toBe('false')
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe('')
  })

  it('toggles independent items in multiple mode', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <AccordionExample type="multiple" defaultValue={['a']} />
    ))
    const buttons = Array.from(
      host.querySelectorAll<HTMLButtonElement>('button'),
    )
    const [first, , third] = buttons

    await user.click(third)
    await flush()
    expect(first.getAttribute('aria-expanded')).toBe('true')
    expect(third.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      '["a","c"]',
    )

    await user.click(first)
    await flush()
    expect(first.getAttribute('aria-expanded')).toBe('false')
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      '["c"]',
    )
  })

  it('skips disabled items during arrow, Home and End navigation', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <AccordionExample type="single" defaultValue="a" />
    ))
    const buttons = Array.from(
      host.querySelectorAll<HTMLButtonElement>('button'),
    )
    const [first, second, third] = buttons
    expect(second.disabled).toBe(true)
    expect(second.getAttribute('data-disabled')).toBe('')
    expect(second.getAttribute('data-state')).toBe('closed')

    first.focus()
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(third)
    await user.keyboard('{End}')
    expect(document.activeElement).toBe(third)
    await user.keyboard('{Home}')
    expect(document.activeElement).toBe(first)
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(third)
  })

  it('uses left/right keys in horizontal RTL mode and supports custom ids', async () => {
    const user = userEvent.setup()
    function App() {
      return (
        <AccordionRoot type="single" orientation="horizontal" dir="rtl">
          <AccordionItem value="a">
            <AccordionTrigger id="trigger-a">A</AccordionTrigger>
            <AccordionContent id="content-a">A content</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>B</AccordionTrigger>
            <AccordionContent>B content</AccordionContent>
          </AccordionItem>
        </AccordionRoot>
      )
    }
    const { host } = mount(App)
    await flush()
    const first = host.querySelector<HTMLButtonElement>('#trigger-a')!
    const second = host.querySelectorAll<HTMLButtonElement>('button')[1]

    expect(first.getAttribute('aria-controls')).toBe('content-a')
    first.focus()
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(second)
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(first)
  })

  it('keeps closed accordion panels mounted and hidden when requested', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <AccordionExample type="single" unmountOnHide={false} />
    ))
    const first = host.querySelector<HTMLButtonElement>('button')!
    const panel = host.querySelector<HTMLElement>('#panel-a')!
    expect(panel.hidden).toBe(true)
    expect(panel.textContent).toBe('Content A')

    await user.click(first)
    await flush()
    expect(panel.hidden).toBe(false)
  })

  it('reports refused controlled accordion changes', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function App() {
      return (
        <AccordionRoot
          type="single"
          modelValue="a"
          collapsible
          onUpdateModelValue={changes}
        >
          <AccordionItem value="a">
            <AccordionTrigger>A</AccordionTrigger>
            <AccordionContent>A content</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>B</AccordionTrigger>
            <AccordionContent>B content</AccordionContent>
          </AccordionItem>
        </AccordionRoot>
      )
    }
    const { host } = mount(App)
    const buttons = host.querySelectorAll<HTMLButtonElement>('button')
    await user.click(buttons[1])
    await flush()
    expect(changes).toHaveBeenCalledWith('b')
    expect(buttons[0].getAttribute('aria-expanded')).toBe('true')
    expect(buttons[1].getAttribute('aria-expanded')).toBe('false')
  })
})
