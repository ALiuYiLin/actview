import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  ComboboxAnchor,
  ComboboxArrow,
  ComboboxCancel,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxViewport,
} from '@actview/reka-ui/combobox'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

const fruits = ['Apple', 'Banana', 'Cherry']

function FruitCombobox(props: {
  open?: boolean
  defaultOpen?: boolean
  modelValue?: any
  defaultValue?: any
  multiple?: boolean
  disabled?: boolean
  position?: 'inline' | 'popper'
  resetSearchTermOnBlur?: boolean
  resetSearchTermOnSelect?: boolean
  openOnFocus?: boolean
  openOnClick?: boolean
  ignoreFilter?: boolean
  resetModelValueOnClear?: boolean
  clearValue?: () => any
  hideWhenEmpty?: boolean
  loop?: boolean
  displayValue?: (value: any) => string
  onUpdate?: (value: any) => void
  onOpenChange?: (open: boolean) => void
  withGroup?: boolean
}) {
  return (
    <div>
      <button data-testid="outside">Outside</button>
      <ComboboxRoot
        open={props.open}
        defaultOpen={props.defaultOpen}
        modelValue={props.modelValue}
        defaultValue={props.defaultValue}
        multiple={props.multiple}
        disabled={props.disabled}
        resetSearchTermOnBlur={props.resetSearchTermOnBlur}
        resetSearchTermOnSelect={props.resetSearchTermOnSelect}
        openOnFocus={props.openOnFocus}
        openOnClick={props.openOnClick}
        ignoreFilter={props.ignoreFilter}
        resetModelValueOnClear={props.resetModelValueOnClear}
        clearValue={props.clearValue}
        loop={props.loop}
        onUpdateModelValue={props.onUpdate}
        onOpenChange={props.onOpenChange}
      >
        <ComboboxAnchor data-testid="anchor">
          <ComboboxInput
            data-testid="input"
            placeholder="Search fruit"
            displayValue={props.displayValue}
          />
          <ComboboxTrigger data-testid="trigger">▼</ComboboxTrigger>
          <ComboboxCancel data-testid="cancel">×</ComboboxCancel>
        </ComboboxAnchor>
        <ComboboxPortal>
          <ComboboxContent
            data-testid="content"
            position={props.position}
            hideWhenEmpty={props.hideWhenEmpty}
          >
            <ComboboxArrow data-testid="arrow" />
            <ComboboxViewport data-testid="viewport">
              {props.withGroup ? (
                <ComboboxGroup data-testid="group">
                  <ComboboxLabel data-testid="label">Fruits</ComboboxLabel>
                  {fruits.map((fruit) => (
                    <ComboboxItem
                      key={fruit}
                      value={fruit}
                      textValue={fruit}
                      data-testid={fruit.toLowerCase()}
                    >
                      <ComboboxItemIndicator
                        data-testid={`${fruit.toLowerCase()}-indicator`}
                      >
                        ✓
                      </ComboboxItemIndicator>
                      {fruit}
                    </ComboboxItem>
                  ))}
                </ComboboxGroup>
              ) : (
                fruits.map((fruit) => (
                  <ComboboxItem
                    key={fruit}
                    value={fruit}
                    textValue={fruit}
                    data-testid={fruit.toLowerCase()}
                  >
                    <ComboboxItemIndicator
                      data-testid={`${fruit.toLowerCase()}-indicator`}
                    >
                      ✓
                    </ComboboxItemIndicator>
                    {fruit}
                  </ComboboxItem>
                ))
              )}
              <ComboboxEmpty data-testid="empty">No results</ComboboxEmpty>
              <ComboboxSeparator data-testid="separator" />
            </ComboboxViewport>
          </ComboboxContent>
        </ComboboxPortal>
      </ComboboxRoot>
    </div>
  )
}

describe('Combobox', () => {
  it('renders a combobox input, trigger and no content while closed', async () => {
    const { host } = mountView(() => <FruitCombobox />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    expect(input.getAttribute('role')).toBe('combobox')
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(input.getAttribute('aria-controls')).toBeNull()
    expect(input.getAttribute('aria-autocomplete')).toBe('list')
    expect(input.getAttribute('autocomplete')).toBe('off')
    expect(input.value).toBe('')
    expect(trigger.getAttribute('tabindex')).toBe('-1')
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(document.querySelector('[role="option"]')).toBeNull()
  })

  it('opens on typing, filters items, navigates and selects with Enter', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => <FruitCombobox onUpdate={updates} />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'a')
    await flush()
    await flush()
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content.getAttribute('role')).toBe('listbox')
    expect(input.getAttribute('aria-expanded')).toBe('true')
    expect(input.getAttribute('aria-controls')).toBe(content.id)
    // Only Apple and Banana contain an "a".
    expect(document.querySelector('[data-testid="apple"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="banana"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="cherry"]')).toBeNull()
    const apple = document.querySelector<HTMLElement>('[data-testid="apple"]')!
    expect(apple.getAttribute('data-highlighted')).toBe('')
    expect(input.getAttribute('aria-activedescendant')).toBe(apple.id)

    await user.keyboard('{ArrowDown}')
    await flush()
    const banana = document.querySelector<HTMLElement>(
      '[data-testid="banana"]',
    )!
    expect(banana.getAttribute('data-highlighted')).toBe('')
    expect(input.getAttribute('aria-activedescendant')).toBe(banana.id)

    await user.keyboard('{Enter}')
    await flush()
    await flush()
    expect(updates).toHaveBeenCalledWith('Banana')
    expect(input.value).toBe('Banana')
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(input.getAttribute('aria-expanded')).toBe('false')
  })

  it('opens from the trigger, focuses the input and selects an item by click', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => <FruitCombobox onUpdate={updates} />)
    await flush()
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.click(trigger)
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(input)
    const apple = document.querySelector<HTMLElement>('[data-testid="apple"]')!
    expect(apple.getAttribute('data-highlighted')).toBe('')
    expect(input.getAttribute('aria-activedescendant')).toBe(apple.id)

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="banana"]')!,
    )
    await flush()
    await flush()
    expect(updates).toHaveBeenCalledWith('Banana')
    expect(input.value).toBe('Banana')
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(document.activeElement).toBe(input)

    await user.click(trigger)
    await flush()
    await flush()
    const banana = document.querySelector<HTMLElement>(
      '[data-testid="banana"]',
    )!
    expect(banana.getAttribute('aria-selected')).toBe('true')
    expect(banana.getAttribute('data-highlighted')).toBe('')
    expect(document.activeElement).toBe(input)
  })

  it('toggles multiple values and stays open while selecting', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitCombobox multiple defaultValue={[]} onUpdate={updates} />
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.click(input)
    await flush()
    // openOnClick defaults to false, so clicking the input does not open.
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    await user.type(input, 'a')
    await flush()
    await flush()
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="apple"]')!,
    )
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Apple'])
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    expect(
      document
        .querySelector('[data-testid="apple"]')
        ?.getAttribute('aria-selected'),
    ).toBe('true')
    expect(document.activeElement).toBe(input)

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="banana"]')!,
    )
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Apple', 'Banana'])
    await user.click(
      document.querySelector<HTMLElement>('[data-testid="apple"]')!,
    )
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Banana'])
  })

  it('shows the empty state, hides empty content and restores options when clearing', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <FruitCombobox hideWhenEmpty />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'zzz')
    await flush()
    await flush()
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content.getAttribute('data-empty')).toBe('')
    expect(content.style.display).toBe('none')
    const empty = document.querySelector<HTMLElement>('[data-testid="empty"]')!
    expect(empty.getAttribute('role')).toBe('option')
    expect(empty.getAttribute('aria-disabled')).toBe('true')
    expect(document.querySelector('[data-testid="apple"]')).toBeNull()

    await user.clear(input)
    await flush()
    await flush()
    expect(
      document.querySelector('[role="listbox"]')?.getAttribute('data-empty'),
    ).toBeNull()
    expect(document.querySelector('[data-testid="empty"]')).toBeNull()
    expect(document.querySelectorAll('[role="option"]').length).toBe(3)
  })

  it('supports ignoreFilter and custom filtered text', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <FruitCombobox ignoreFilter />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'zzz')
    await flush()
    await flush()
    expect(document.querySelectorAll('[role="option"]').length).toBe(3)
    expect(document.querySelector('[data-testid="empty"]')).toBeNull()
  })

  it('resets the search term on blur to the selected label and supports displayValue', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FruitCombobox
        defaultValue="Apple"
        displayValue={(value) => (value ? `${value} (fruit)` : '')}
      />
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    expect(input.value).toBe('Apple (fruit)')
    await user.click(input)
    await user.clear(input)
    await user.type(input, 'ban')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="banana"]')).not.toBeNull()
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="outside"]')!,
    )
    await new Promise((resolve) => setTimeout(resolve, 10))
    await flush()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(input.value).toBe('Apple (fruit)')
  })

  it('clears the input and optionally the model with ComboboxCancel', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitCombobox
        defaultValue="Apple"
        resetModelValueOnClear
        clearValue={() => undefined}
        onUpdate={updates}
      />
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    expect(input.value).toBe('Apple')
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="trigger"]')!,
    )
    await flush()
    await flush()
    await user.click(host.querySelector<HTMLElement>('[data-testid="cancel"]')!)
    await flush()
    expect(input.value).toBe('')
    expect(updates).toHaveBeenLastCalledWith(undefined)
    expect(document.activeElement).toBe(input)
    // Clearing the search shows all options again.
    expect(document.querySelectorAll('[role="option"]').length).toBe(3)
  })

  it('supports controlled open/model values and openOnFocus/openOnClick', async () => {
    const user = userEvent.setup()
    const opens = vi.fn()
    const { host } = mountView(() => (
      <FruitCombobox open={false} onOpenChange={opens} modelValue="Apple" />
    ))
    await flush()
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await user.click(trigger)
    await flush()
    expect(opens).toHaveBeenCalledWith(true)
    expect(document.querySelector('[role="listbox"]')).toBeNull()

    cleanupMounted()
    const opens2 = vi.fn()
    const { host: host2 } = mountView(() => (
      <FruitCombobox openOnFocus openOnClick onOpenChange={opens2} />
    ))
    await flush()
    const input2 = host2.querySelector<HTMLInputElement>(
      '[data-testid="input"]',
    )!
    input2.focus()
    await flush()
    await flush()
    expect(opens2).toHaveBeenCalledWith(true)
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
  })

  it('wires group, label, separator and arrow ARIA', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FruitCombobox withGroup position="popper" />
    ))
    await flush()
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="trigger"]')!,
    )
    await flush()
    await flush()
    const group = document.querySelector<HTMLElement>('[data-testid="group"]')!
    const label = document.querySelector<HTMLElement>('[data-testid="label"]')!
    expect(group.getAttribute('role')).toBe('group')
    expect(group.getAttribute('aria-labelledby')).toBe(label.id)
    const separator = document.querySelector<HTMLElement>(
      '[data-testid="separator"]',
    )!
    expect(separator.getAttribute('aria-hidden')).toBe('true')
    expect(document.querySelector('[data-testid="arrow"]')).not.toBeNull()
  })

  it('closes on Escape and outside interaction', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <FruitCombobox />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'a')
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(document.activeElement).toBe(input)
    await user.type(input, 'p')
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="outside"]')!,
    )
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
  })

  it('disables input and trigger through the root', async () => {
    const user = userEvent.setup()
    const opens = vi.fn()
    const { host } = mountView(() => (
      <FruitCombobox disabled onOpenChange={opens} />
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    const trigger = host.querySelector<HTMLButtonElement>(
      '[data-testid="trigger"]',
    )!
    expect(input.disabled).toBe(true)
    expect(trigger.disabled).toBe(true)
    await user.click(trigger)
    await flush()
    expect(opens).not.toHaveBeenCalled()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
  })
})
