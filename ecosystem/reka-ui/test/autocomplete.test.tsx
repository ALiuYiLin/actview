import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  AutocompleteArrow,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemIndicator,
  AutocompleteLabel,
  AutocompletePortal,
  AutocompleteRoot,
  AutocompleteSeparator,
  AutocompleteTrigger,
  AutocompleteViewport,
} from '@actview/reka-ui/autocomplete'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

const fruits = ['Apple', 'Apricot', 'Banana']

function FruitAutocomplete(props: {
  modelValue?: string
  defaultValue?: string
  open?: boolean
  defaultOpen?: boolean
  disabled?: boolean
  ignoreFilter?: boolean
  position?: 'inline' | 'popper'
  withGroup?: boolean
  onUpdate?: (value: string) => void
  onOpenChange?: (open: boolean) => void
}) {
  return (
    <div>
      <button data-testid="outside">Outside</button>
      <AutocompleteRoot
        modelValue={props.modelValue}
        defaultValue={props.defaultValue}
        open={props.open}
        defaultOpen={props.defaultOpen}
        disabled={props.disabled}
        ignoreFilter={props.ignoreFilter}
        onUpdateModelValue={props.onUpdate}
        onOpenChange={props.onOpenChange}
      >
        <div data-testid="anchor">
          <AutocompleteInput data-testid="input" placeholder="Search fruit" />
          <AutocompleteTrigger data-testid="trigger">▼</AutocompleteTrigger>
        </div>
        <AutocompletePortal>
          <AutocompleteContent data-testid="content" position={props.position}>
            <AutocompleteArrow data-testid="arrow" />
            <AutocompleteViewport data-testid="viewport">
              {props.withGroup ? (
                <AutocompleteGroup data-testid="group">
                  <AutocompleteLabel data-testid="label">
                    Fruits
                  </AutocompleteLabel>
                  {fruits.map((fruit) => (
                    <AutocompleteItem
                      key={fruit}
                      value={fruit}
                      textValue={fruit}
                      data-testid={fruit.toLowerCase()}
                    >
                      <AutocompleteItemIndicator
                        data-testid={`${fruit.toLowerCase()}-indicator`}
                      >
                        ✓
                      </AutocompleteItemIndicator>
                      {fruit}
                    </AutocompleteItem>
                  ))}
                </AutocompleteGroup>
              ) : (
                fruits.map((fruit) => (
                  <AutocompleteItem
                    key={fruit}
                    value={fruit}
                    textValue={fruit}
                    data-testid={fruit.toLowerCase()}
                  >
                    <AutocompleteItemIndicator
                      data-testid={`${fruit.toLowerCase()}-indicator`}
                    >
                      ✓
                    </AutocompleteItemIndicator>
                    {fruit}
                  </AutocompleteItem>
                ))
              )}
              <AutocompleteEmpty data-testid="empty">
                No results
              </AutocompleteEmpty>
              <AutocompleteSeparator data-testid="separator" />
            </AutocompleteViewport>
          </AutocompleteContent>
        </AutocompletePortal>
      </AutocompleteRoot>
    </div>
  )
}

describe('Autocomplete', () => {
  it('renders the input text and exposes combobox semantics', async () => {
    const { host } = mountView(() => <FruitAutocomplete defaultValue="Ap" />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    expect(input.value).toBe('Ap')
    expect(input.getAttribute('role')).toBe('combobox')
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(input.getAttribute('aria-controls')).toBeNull()
    expect(input.getAttribute('aria-autocomplete')).toBe('list')
    expect(document.querySelector('[role="listbox"]')).toBeNull()
  })

  it('updates modelValue while typing, filters by text and selects with Enter', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => <FruitAutocomplete onUpdate={updates} />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'ap')
    await flush()
    await flush()
    expect(updates).toHaveBeenLastCalledWith('ap')
    expect(input.value).toBe('ap')
    const content = document.querySelector<HTMLElement>(
      '[data-testid="content"]',
    )!
    expect(content.getAttribute('role')).toBe('listbox')
    expect(document.querySelector('[data-testid="apple"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="apricot"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="banana"]')).toBeNull()
    const apple = document.querySelector<HTMLElement>('[data-testid="apple"]')!
    expect(apple.getAttribute('data-highlighted')).toBe('')
    expect(input.getAttribute('aria-activedescendant')).toBe(apple.id)

    await user.keyboard('{Enter}')
    await flush()
    await flush()
    expect(updates).toHaveBeenLastCalledWith('Apple')
    expect(input.value).toBe('Apple')
    expect(document.querySelector('[role="listbox"]')).toBeNull()
  })

  it('filters when opened from the trigger, focuses the input and selects by click', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitAutocomplete defaultValue="Ap" onUpdate={updates} />
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    const trigger = host.querySelector<HTMLElement>('[data-testid="trigger"]')!
    await user.click(trigger)
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    expect(document.activeElement).toBe(input)
    expect(document.querySelector('[data-testid="apple"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="apricot"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="banana"]')).toBeNull()
    const apple = document.querySelector<HTMLElement>('[data-testid="apple"]')!
    expect(apple.getAttribute('data-highlighted')).toBe('')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')

    await user.click(
      document.querySelector<HTMLElement>('[data-testid="apricot"]')!,
    )
    await flush()
    await flush()
    expect(updates).toHaveBeenLastCalledWith('Apricot')
    expect(input.value).toBe('Apricot')
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(document.activeElement).toBe(input)
  })

  it('shows the empty state for unmatched text and restores items when cleared', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <FruitAutocomplete />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'zzz')
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="empty"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="apple"]')).toBeNull()
    expect(
      document.querySelector('[role="listbox"]')?.getAttribute('data-empty'),
    ).toBe('')
    await user.clear(input)
    await flush()
    await flush()
    expect(document.querySelector('[data-testid="empty"]')).toBeNull()
    expect(document.querySelectorAll('[role="option"]').length).toBe(3)
  })

  it('supports multiple keystrokes, arrow navigation and click selection', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => <FruitAutocomplete onUpdate={updates} />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'a')
    await flush()
    await flush()
    expect(updates).toHaveBeenLastCalledWith('a')
    expect(document.querySelectorAll('[role="option"]').length).toBe(3)
    await user.keyboard('{ArrowDown}')
    await flush()
    const apricot = document.querySelector<HTMLElement>(
      '[data-testid="apricot"]',
    )!
    expect(apricot.getAttribute('data-highlighted')).toBe('')
    await user.click(apricot)
    await flush()
    await flush()
    expect(updates).toHaveBeenLastCalledWith('Apricot')
    expect(input.value).toBe('Apricot')
  })

  it('keeps the typed search on blur because resetSearchTermOnBlur defaults to false', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <FruitAutocomplete />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'ap')
    await flush()
    await flush()
    await user.click(
      host.querySelector<HTMLElement>('[data-testid="outside"]')!,
    )
    await new Promise((resolve) => setTimeout(resolve, 10))
    await flush()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(input.value).toBe('ap')
  })

  it('supports ignoreFilter, group ARIA and the popper arrow', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FruitAutocomplete withGroup ignoreFilter position="popper" />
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
    expect(document.querySelector('[data-testid="arrow"]')).not.toBeNull()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'zzz')
    await flush()
    await flush()
    expect(document.querySelectorAll('[role="option"]').length).toBe(3)
    expect(document.querySelector('[data-testid="empty"]')).toBeNull()
  })

  it('honours controlled open and disabled roots', async () => {
    const user = userEvent.setup()
    const opens = vi.fn()
    const { host } = mountView(() => (
      <FruitAutocomplete open={false} onOpenChange={opens} />
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    await user.type(input, 'ap')
    await flush()
    expect(opens).toHaveBeenCalledWith(true)
    expect(document.querySelector('[role="listbox"]')).toBeNull()

    cleanupMounted()
    const opens2 = vi.fn()
    const { host: host2 } = mountView(() => (
      <FruitAutocomplete disabled onOpenChange={opens2} />
    ))
    await flush()
    const input2 = host2.querySelector<HTMLInputElement>(
      '[data-testid="input"]',
    )!
    expect(input2.disabled).toBe(true)
    await user.type(input2, 'ap')
    await flush()
    expect(opens2).not.toHaveBeenCalled()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
  })

  it('can be opened by typing while closed and closed with Escape', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <FruitAutocomplete />)
    await flush()
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    input.focus()
    await user.type(input, 'ap')
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).not.toBeNull()
    await user.keyboard('{Escape}')
    await flush()
    await flush()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(document.activeElement).toBe(input)
  })
})
