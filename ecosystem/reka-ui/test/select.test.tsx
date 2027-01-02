import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  SelectArrow,
  SelectContent,
  SelectGroup,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectRoot,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from '@actview/reka-ui/select'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

const fruits = ['Apple', 'Banana', 'Cherry']

function FruitSelect(props: {
  open?: boolean
  defaultOpen?: boolean
  modelValue?: any
  defaultValue?: any
  multiple?: boolean
  disabled?: boolean
  required?: boolean
  name?: string
  nullableValue?: string
  position?: 'item-aligned' | 'popper'
  loop?: boolean
  placeholder?: string
  onUpdate?: (value: any) => void
  onOpenChange?: (open: boolean) => void
  onSelectItem?: (value: string, event: any) => void
  withGroup?: boolean
}) {
  const items = (
    <>
      <SelectItem value="Apple" data-testid="apple">
        <SelectItemText>Apple</SelectItemText>
        <SelectItemIndicator data-testid="apple-indicator">
          ✓
        </SelectItemIndicator>
      </SelectItem>
      <SelectItem value="Banana" data-testid="banana">
        <SelectItemText>Banana</SelectItemText>
        <SelectItemIndicator data-testid="banana-indicator">
          ✓
        </SelectItemIndicator>
      </SelectItem>
      <SelectItem value="Cherry" data-testid="cherry">
        <SelectItemText>Cherry</SelectItemText>
      </SelectItem>
    </>
  )
  return (
    <div>
      <button data-testid="outside">Outside</button>
      <SelectRoot
        open={props.open}
        defaultOpen={props.defaultOpen}
        modelValue={props.modelValue}
        defaultValue={props.defaultValue}
        multiple={props.multiple}
        disabled={props.disabled}
        required={props.required}
        name={props.name}
        nullableValue={props.nullableValue}
        onUpdateModelValue={props.onUpdate}
        onOpenChange={props.onOpenChange}
      >
        <SelectTrigger data-testid="trigger">
          <SelectValue data-testid="value" placeholder={props.placeholder} />
          <SelectIcon data-testid="icon" />
        </SelectTrigger>
        <SelectPortal>
          <SelectContent
            data-testid="content"
            position={props.position}
            loop={props.loop}
          >
            <SelectArrow data-testid="arrow" />
            <SelectViewport data-testid="viewport">
              {props.withGroup ? (
                <SelectGroup data-testid="group">
                  <SelectLabel data-testid="label">Fruits</SelectLabel>
                  {items}
                </SelectGroup>
              ) : (
                items
              )}
              <SelectSeparator data-testid="separator" />
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </SelectRoot>
    </div>
  )
}

describe('Select', () => {
  it('renders the closed trigger, value placeholder and icon', async () => {
    const { host } = mountView(() => <FruitSelect placeholder="Pick a fruit" />)
    await flush()
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    const value = host.querySelector<HTMLElement>('[data-testid="value"]')!
    const icon = host.querySelector<HTMLElement>('[data-testid="icon"]')!
    expect(trigger.getAttribute('role')).toBe('combobox')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(trigger.getAttribute('aria-controls')).toBeNull()
    expect(trigger.getAttribute('data-placeholder')).toBe('')
    expect(trigger.getAttribute('data-state')).toBe('closed')
    expect(value.textContent).toBe('Pick a fruit')
    expect(value.getAttribute('data-placeholder')).toBe('Pick a fruit')
    expect(icon.textContent).toBe('▼')
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    // Nothing role=option is exposed while the content is closed.
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(document.querySelector('[role="option"]')).toBeNull()
    expect(document.querySelector('[data-reka-select-hidden]')).not.toBeNull()
  })

  it('opens, focuses the selected item and selects with a click', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitSelect placeholder="Pick a fruit" onUpdate={updates} />
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await user.click(trigger)
    await flush()
    await flush()
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    const apple = document.querySelector<HTMLElement>('[data-testid="apple"]')!
    expect(content.getAttribute('role')).toBe('listbox')
    expect(content.getAttribute('data-state')).toBe('open')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(trigger.getAttribute('aria-controls')).toBe(content.id)
    expect(content.querySelectorAll('[role="option"]').length).toBe(3)
    expect(apple.getAttribute('aria-selected')).toBe('false')
    expect(apple.getAttribute('tabindex')).toBe('-1')
    expect(document.activeElement).toBe(apple)

    await user.click(apple)
    await flush()
    await flush()
    expect(updates).toHaveBeenCalledWith('Apple')
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      'Apple',
    )
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(trigger.getAttribute('data-placeholder')).toBeNull()
    expect(document.activeElement).toBe(trigger)
    expect(document.querySelector('[role="listbox"]')).toBeNull()

    await user.click(trigger)
    await flush()
    await flush()
    const apple2 = document.querySelector<HTMLElement>('[data-testid="apple"]')!
    expect(apple2.getAttribute('aria-selected')).toBe('true')
    expect(apple2.getAttribute('data-state')).toBe('checked')
    expect(document.activeElement).toBe(apple2)
    expect(
      document
        .querySelector('[data-testid="apple-indicator"]')
        ?.getAttribute('data-state'),
    ).toBe('checked')
    expect(
      document.querySelector('[data-testid="banana-indicator"]'),
    ).toBeNull()
  })

  it('navigates with the keyboard, selects with Enter and restores focus on Escape', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitSelect defaultValue="Banana" onUpdate={updates} />
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    await flush()
    await flush()
    const banana = document.querySelector<HTMLElement>(
      '[data-testid="banana"]',
    )!
    const cherry = document.querySelector<HTMLElement>(
      '[data-testid="cherry"]',
    )!
    expect(document.activeElement).toBe(banana)
    expect(banana.getAttribute('data-highlighted')).toBe('')

    await user.keyboard('{ArrowDown}')
    await flush()
    expect(document.activeElement).toBe(cherry)
    expect(cherry.getAttribute('data-highlighted')).toBe('')
    expect(banana.getAttribute('data-highlighted')).toBeNull()

    // Home/End move to the edges.
    await user.keyboard('{Home}')
    await flush()
    expect(document.activeElement).toBe(
      document.querySelector('[data-testid="apple"]'),
    )
    await user.keyboard('{End}')
    await flush()
    expect(document.activeElement).toBe(cherry)

    // Tab does not leave the open listbox.
    await user.keyboard('{Tab}')
    await flush()
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    expect(cherry.isConnected).toBe(true)

    await user.keyboard('{ArrowUp}')
    await flush()
    await user.keyboard('{Enter}')
    await flush()
    await flush()
    // Re-selecting the current value closes the listbox without a change event.
    expect(updates).not.toHaveBeenCalled()
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      'Banana',
    )
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    await user.keyboard('{ArrowUp}')
    await flush()
    await flush()
    const reopened = document.querySelector<HTMLElement>(
      '[data-testid="banana"]',
    )!
    expect(document.activeElement).toBe(reopened)
    await user.keyboard('{ArrowUp}')
    await flush()
    await user.keyboard('{Enter}')
    await flush()
    await flush()
    expect(updates).toHaveBeenCalledWith('Apple')
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      'Apple',
    )
    expect(document.activeElement).toBe(trigger)

    await user.keyboard('{ArrowUp}')
    await flush()
    await flush()
    expect(document.activeElement).toBe(
      document.querySelector('[data-testid="apple"]'),
    )
    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('toggles multiple values and keeps the list disconnected from focus restoration', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitSelect multiple defaultValue={[]} onUpdate={updates} />
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await user.click(trigger)
    await flush()
    await flush()
    const apple = () =>
      document.querySelector<HTMLElement>('[data-testid="apple"]')!
    const cherry = () =>
      document.querySelector<HTMLElement>('[data-testid="cherry"]')!
    await user.click(apple())
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Apple'])
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      'Apple',
    )
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    expect(apple().getAttribute('aria-selected')).toBe('true')

    await user.click(cherry())
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Apple', 'Cherry'])
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      'Apple, Cherry',
    )
    expect(cherry().getAttribute('aria-selected')).toBe('true')

    await user.click(apple())
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Cherry'])
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      'Cherry',
    )

    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('selects by typeahead while closed, cycles matches and skips disabled items', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <SelectRoot onUpdateModelValue={updates}>
        <SelectTrigger data-testid="trigger">
          <SelectValue data-testid="value" placeholder="Pick" />
        </SelectTrigger>
        <SelectPortal>
          <SelectContent>
            <SelectViewport>
              <SelectItem value="Apple">
                <SelectItemText>Apple</SelectItemText>
              </SelectItem>
              <SelectItem value="Apricot">
                <SelectItemText>Apricot</SelectItemText>
              </SelectItem>
              <SelectItem value="Banana" disabled>
                <SelectItemText>Banana</SelectItemText>
              </SelectItem>
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </SelectRoot>
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    trigger.focus()
    await user.keyboard('a')
    await flush()
    expect(updates).toHaveBeenLastCalledWith('Apple')
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      'Apple',
    )
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    await user.keyboard('a')
    await flush()
    expect(updates).toHaveBeenLastCalledWith('Apricot')
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe(
      'Apricot',
    )
    await user.keyboard('b')
    await flush()
    // Banana is disabled and must be skipped.
    expect(updates).toHaveBeenLastCalledWith('Apricot')
  })

  it('opens with Space and Enter from the trigger', async () => {
    const user = userEvent.setup()
    const opens = vi.fn()
    const { host } = mountView(() => (
      <FruitSelect placeholder="Pick" onOpenChange={opens} />
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    trigger.focus()
    await user.keyboard(' ')
    await flush()
    expect(opens).toHaveBeenCalledWith(true)
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    await user.keyboard('{Escape}')
    await flush()
    await flush()
    await user.keyboard('{Enter}')
    await flush()
    expect(opens).toHaveBeenLastCalledWith(true)
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
  })

  it('renders the hidden native select for forms and nullableValue', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FruitSelect
        name="fruit"
        required
        defaultValue="Banana"
        nullableValue="none"
      />
    ))
    await flush()
    const select = host.querySelector<HTMLSelectElement>(
      'select[name="fruit"]',
    )!
    expect(select).not.toBeNull()
    expect(select.required).toBe(true)
    expect(select.multiple).toBe(false)
    expect(Array.from(select.options).map((option) => option.value)).toEqual([
      'Apple',
      'Banana',
      'Cherry',
    ])
    expect(select.value).toBe('Banana')

    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await user.click(trigger)
    await flush()
    await flush()
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="cherry"]')!,
    )
    await flush()
    await flush()
    expect(select.value).toBe('Cherry')

    cleanupMounted()
    const { host: host2 } = mountView(() => (
      <FruitSelect name="fruit" defaultValue={undefined} nullableValue="none" />
    ))
    await flush()
    const select2 = host2.querySelector<HTMLSelectElement>(
      'select[name="fruit"]',
    )!
    expect(select2.value).toBe('none')
    expect(Array.from(select2.options).map((option) => option.value)).toEqual([
      'none',
      'Apple',
      'Banana',
      'Cherry',
    ])
  })

  it('supports multiple form values and disabled options in the native select', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <SelectRoot name="fruits" multiple defaultValue={['Apple']}>
        <SelectTrigger data-testid="trigger">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectPortal>
          <SelectContent>
            <SelectViewport>
              <SelectItem value="Apple">
                <SelectItemText>Apple</SelectItemText>
              </SelectItem>
              <SelectItem value="Banana" disabled>
                <SelectItemText>Banana</SelectItemText>
              </SelectItem>
              <SelectItem value="Cherry" data-testid="cherry">
                <SelectItemText>Cherry</SelectItemText>
              </SelectItem>
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </SelectRoot>
    ))
    await flush()
    const select = host.querySelector<HTMLSelectElement>(
      'select[name="fruits"]',
    )!
    expect(select.multiple).toBe(true)
    expect(Array.from(select.selectedOptions).map((o) => o.value)).toEqual([
      'Apple',
    ])
    expect(select.options[1].disabled).toBe(true)
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="trigger"]')!,
    )
    await flush()
    await flush()
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="cherry"]')!,
    )
    await flush()
    expect(Array.from(select.selectedOptions).map((o) => o.value)).toEqual([
      'Apple',
      'Cherry',
    ])
  })

  it('wires ARIA for groups, labels, separators and the popper arrow', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FruitSelect withGroup position="popper" defaultValue="Apple" />
    ))
    await flush()
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="trigger"]')!,
    )
    await flush()
    await flush()
    const group = document.querySelector<HTMLElement>('[data-testid="group"]')!
    const label = document.querySelector<HTMLElement>('[data-testid="label"]')!
    const separator = document.querySelector<HTMLElement>(
      '[data-testid="separator"]',
    )!
    expect(group.getAttribute('role')).toBe('group')
    expect(group.getAttribute('aria-labelledby')).toBe(label.id)
    expect(separator.getAttribute('aria-hidden')).toBe('true')
    const apple = document.querySelector<HTMLElement>('[data-testid="apple"]')!
    const textId = apple.getAttribute('aria-labelledby')!
    expect(document.getElementById(textId)?.textContent).toBe('Apple')
    expect(document.querySelector('[data-testid="arrow"]')).not.toBeNull()
    expect(
      document
        .querySelector('[data-testid="apple-indicator"]')
        ?.getAttribute('data-state'),
    ).toBe('checked')
  })

  it('honours callbacks, item select cancellation and controlled roots', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const opens = vi.fn()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitSelect onOpenChange={opens} onUpdate={updates} />
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await user.click(trigger)
    await flush()
    expect(opens).toHaveBeenCalledWith(true)
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="outside"]')!,
    )
    await flush()
    await flush()
    expect(opens).toHaveBeenLastCalledWith(false)
    expect(document.querySelector('[role="listbox"]')).toBeNull()

    cleanupMounted()
    const { host: host2 } = mountView(() => (
      <SelectRoot
        open={false}
        onOpenChange={opens}
        modelValue="Apple"
        onUpdateModelValue={updates}
      >
        <SelectTrigger data-testid="trigger">
          <SelectValue data-testid="value" placeholder="Pick" />
        </SelectTrigger>
        <SelectPortal>
          <SelectContent>
            <SelectViewport>
              <SelectItem
                value="Apple"
                data-testid="apple"
                onSelect={(event) => {
                  if (event.detail.value === 'Apple') event.preventDefault()
                }}
              >
                <SelectItemText>Apple</SelectItemText>
              </SelectItem>
              <SelectItem value="Banana" data-testid="banana">
                <SelectItemText>Banana</SelectItemText>
              </SelectItem>
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </SelectRoot>
    ))
    await flush()
    const trigger2 = host2.querySelector<HTMLElement>(
      '[data-testid="trigger"]',
    )!
    await user.click(trigger2)
    await flush()
    // The controlled open state is still closed.
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(opens).toHaveBeenLastCalledWith(true)
    expect(host2.querySelector('[data-testid="value"]')?.textContent).toBe(
      'Apple',
    )
  })

  it('cancels item selection with preventDefault and keeps the popup open', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <SelectRoot defaultOpen onUpdateModelValue={updates}>
        <SelectTrigger data-testid="trigger">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent>
          <SelectViewport>
            <SelectItem
              value="Apple"
              data-testid="apple"
              onSelect={(event) => event.preventDefault()}
            >
              <SelectItemText>Apple</SelectItemText>
            </SelectItem>
            <SelectItem value="Banana" data-testid="banana">
              <SelectItemText>Banana</SelectItemText>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectRoot>
    ))
    await flush()
    await flush()
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="apple"]')!,
    )
    await flush()
    expect(updates).not.toHaveBeenCalled()
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="banana"]')!,
    )
    await flush()
    await flush()
    expect(updates).toHaveBeenCalledWith('Banana')
  })

  it('disables the trigger and ignores interactions', async () => {
    const user = userEvent.setup()
    const opens = vi.fn()
    const { host } = mountView(() => (
      <FruitSelect disabled onOpenChange={opens} />
    ))
    await flush()
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    expect(trigger.disabled).toBe(true)
    expect(trigger.getAttribute('data-disabled')).toBe('')
    await user.click(trigger)
    await flush()
    expect(opens).not.toHaveBeenCalled()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
  })
})
