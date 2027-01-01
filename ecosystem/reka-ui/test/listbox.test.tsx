import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  ListboxContent,
  ListboxFilter,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxRoot,
} from '@actview/reka-ui/listbox'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

const fruits = ['Apple', 'Banana', 'Cherry']

function FruitListbox(props: {
  multiple?: boolean
  defaultValue?: any
  max?: number
  loop?: boolean
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  disabled?: boolean
  selectionBehavior?: 'toggle' | 'replace'
  name?: string
  onUpdate?: (value: any) => void
  onInvalid?: (value: any) => void
  onHighlight?: (payload: any) => void
}) {
  return (
    <ListboxRoot
      multiple={props.multiple}
      defaultValue={props.defaultValue}
      max={props.max}
      loop={props.loop}
      orientation={props.orientation}
      dir={props.dir}
      disabled={props.disabled}
      selectionBehavior={props.selectionBehavior}
      name={props.name}
      onUpdateModelValue={props.onUpdate}
      onInvalid={props.onInvalid}
      onHighlight={props.onHighlight}
    >
      <ListboxContent data-testid="content">
        {fruits.map((fruit) => (
          <ListboxItem
            key={fruit}
            value={fruit}
            data-testid={fruit.toLowerCase()}
          >
            {fruit}
            <ListboxItemIndicator data-testid={`${fruit.toLowerCase()}-indicator`}>
              ✓
            </ListboxItemIndicator>
          </ListboxItem>
        ))}
      </ListboxContent>
    </ListboxRoot>
  )
}

describe('Listbox', () => {
  it('renders option semantics and selects a single item on click', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const highlights = vi.fn()
    const { host } = mountView(() => (
      <FruitListbox onUpdate={updates} onHighlight={highlights} />
    ))
    const content = host.querySelector<HTMLElement>('[data-testid="content"]')!
    const apple = host.querySelector<HTMLElement>('[data-testid="apple"]')!

    expect(content.getAttribute('role')).toBe('listbox')
    expect(content.getAttribute('aria-orientation')).toBe('vertical')
    expect(content.getAttribute('aria-multiselectable')).toBe('false')
    expect(content.getAttribute('tabindex')).toBe('0')
    expect(apple.getAttribute('role')).toBe('option')
    expect(apple.getAttribute('aria-selected')).toBe('false')
    expect(apple.getAttribute('data-state')).toBe('unchecked')
    expect(apple.getAttribute('tabindex')).toBe('-1')

    await user.click(apple)
    await flush()
    expect(updates).toHaveBeenCalledWith('Apple')
    expect(apple.getAttribute('aria-selected')).toBe('true')
    expect(apple.getAttribute('data-state')).toBe('checked')
    expect(apple.getAttribute('data-highlighted')).toBe('')
    expect(apple.getAttribute('tabindex')).toBe('0')
    expect(content.getAttribute('tabindex')).toBe('-1')
    expect(highlights).toHaveBeenCalledWith({ ref: apple, value: 'Apple' })
    expect(
      host.querySelector('[data-testid="apple-indicator"]')?.getAttribute('data-state'),
    ).toBe('checked')

    await user.click(apple)
    await flush()
    expect(updates).toHaveBeenLastCalledWith(undefined)
    expect(apple.getAttribute('aria-selected')).toBe('false')
  })

  it('toggles multiple values, enforces max and emits invalid', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const invalid = vi.fn()
    const { host } = mountView(() => (
      <FruitListbox
        multiple
        defaultValue={[]}
        max={2}
        onUpdate={updates}
        onInvalid={invalid}
      />
    ))
    const apple = host.querySelector<HTMLElement>('[data-testid="apple"]')!
    const banana = host.querySelector<HTMLElement>('[data-testid="banana"]')!
    const cherry = host.querySelector<HTMLElement>('[data-testid="cherry"]')!

    await user.click(apple)
    await user.click(cherry)
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Apple', 'Cherry'])
    expect(apple.getAttribute('aria-selected')).toBe('true')
    expect(cherry.getAttribute('aria-selected')).toBe('true')

    await user.click(banana)
    await flush()
    expect(invalid).toHaveBeenCalledWith('Banana')
    expect(updates).toHaveBeenLastCalledWith(['Apple', 'Cherry'])
    expect(banana.getAttribute('aria-selected')).toBe('false')
    // The blocked item still becomes the highlight target.
    expect(banana.getAttribute('data-highlighted')).toBe('')

    await user.click(apple)
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Cherry'])
  })

  it('supports replace selection and shift-range selection', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitListbox
        multiple
        selectionBehavior="replace"
        defaultValue={['Apple']}
        onUpdate={updates}
      />
    ))
    const content = host.querySelector<HTMLElement>('[data-testid="content"]')!
    const apple = host.querySelector<HTMLElement>('[data-testid="apple"]')!
    const banana = host.querySelector<HTMLElement>('[data-testid="banana"]')!
    const cherry = host.querySelector<HTMLElement>('[data-testid="cherry"]')!

    await user.click(banana)
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Banana'])

    content.focus()
    await flush()
    await user.keyboard('{Shift>}{ArrowDown}{/Shift}')
    await flush()
    expect(updates).toHaveBeenLastCalledWith(['Banana', 'Cherry'])
    expect(banana.getAttribute('aria-selected')).toBe('true')
    expect(cherry.getAttribute('aria-selected')).toBe('true')
    expect(apple.getAttribute('aria-selected')).toBe('false')
  })

  it('navigates with orientation, RTL and loop, then selects with Enter', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitListbox
        orientation="horizontal"
        dir="rtl"
        onUpdate={updates}
      />
    ))
    const content = host.querySelector<HTMLElement>('[data-testid="content"]')!
    const apple = host.querySelector<HTMLElement>('[data-testid="apple"]')!

    content.focus()
    await flush()
    expect(apple.getAttribute('data-highlighted')).toBe('')
    expect(document.activeElement).toBe(apple)

    // RTL: ArrowLeft moves forward, ArrowRight moves backward.
    await user.keyboard('{ArrowLeft}')
    await flush()
    expect(
      host.querySelector('[data-testid="banana"]')?.getAttribute('data-highlighted'),
    ).toBe('')
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(apple.getAttribute('data-highlighted')).toBe('')

    await user.keyboard('{ArrowRight}')
    await flush()
    // Vertical arrows are ignored in horizontal orientation.
    expect(apple.getAttribute('data-highlighted')).toBe('')
    await user.keyboard('{ArrowUp}')
    await flush()
    expect(apple.getAttribute('data-highlighted')).toBe('')

    await user.keyboard('{Enter}')
    await flush()
    expect(updates).toHaveBeenCalledWith('Apple')

    cleanupMounted()
    const { host: host2 } = mountView(() => (
      <FruitListbox loop />
    ))
    const content2 = host2.querySelector<HTMLElement>('[data-testid="content"]')!
    content2.focus()
    await flush()
    await user.keyboard('{ArrowUp}')
    await flush()
    expect(
      host2.querySelector('[data-testid="cherry"]')?.getAttribute('data-highlighted'),
    ).toBe('')
    await user.keyboard('{ArrowDown}')
    await flush()
    expect(
      host2.querySelector('[data-testid="apple"]')?.getAttribute('data-highlighted'),
    ).toBe('')
  })

  it('supports Home/End, typeahead and Space selection', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <FruitListbox onUpdate={updates} />
    ))
    const content = host.querySelector<HTMLElement>('[data-testid="content"]')!
    content.focus()
    await flush()

    await user.keyboard('{End}')
    await flush()
    const cherry = host.querySelector<HTMLElement>('[data-testid="cherry"]')!
    expect(cherry.getAttribute('data-highlighted')).toBe('')

    await user.keyboard('b')
    await flush()
    const banana = host.querySelector<HTMLElement>('[data-testid="banana"]')!
    expect(banana.getAttribute('data-highlighted')).toBe('')

    await user.keyboard(' ')
    await flush()
    expect(updates).toHaveBeenCalledWith('Banana')

    await user.keyboard('{Home}')
    await flush()
    const apple = host.querySelector<HTMLElement>('[data-testid="apple"]')!
    expect(apple.getAttribute('data-highlighted')).toBe('')
  })

  it('cancels selection with preventDefault and disables the root and items', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <ListboxRoot disabled onUpdateModelValue={updates}>
        <ListboxContent data-testid="content">
          <ListboxItem value="a" data-testid="a">
            A
          </ListboxItem>
        </ListboxContent>
      </ListboxRoot>
    ))
    const a = host.querySelector<HTMLElement>('[data-testid="a"]')!
    expect(a.getAttribute('aria-disabled')).toBe('true')
    await user.click(a)
    await flush()
    expect(updates).not.toHaveBeenCalled()

    cleanupMounted()
    const cancelled = vi.fn()
    const { host: host2 } = mountView(() => (
      <ListboxRoot
        onUpdateModelValue={cancelled}
      >
        <ListboxContent>
          <ListboxItem
            value="x"
            data-testid="x"
            onSelect={(event) => event.preventDefault()}
          >
            X
          </ListboxItem>
        </ListboxContent>
      </ListboxRoot>
    ))
    await user.click(host2.querySelector<HTMLElement>('[data-testid="x"]')!)
    await flush()
    expect(cancelled).not.toHaveBeenCalled()
  })

  it('uses the filter as the focusable input and links aria-activedescendant', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const filterUpdates = vi.fn()
    const { host } = mountView(() => (
      <ListboxRoot onUpdateModelValue={updates}>
        <ListboxFilter
          data-testid="filter"
          onUpdateModelValue={filterUpdates}
        />
        <ListboxContent data-testid="content">
          <ListboxItem value="Apple" data-testid="apple">
            Apple
          </ListboxItem>
          <ListboxItem value="Banana" data-testid="banana">
            Banana
          </ListboxItem>
        </ListboxContent>
      </ListboxRoot>
    ))
    const filter = host.querySelector<HTMLInputElement>('[data-testid="filter"]')!
    const content = host.querySelector<HTMLElement>('[data-testid="content"]')!
    const apple = host.querySelector<HTMLElement>('[data-testid="apple"]')!

    await flush()
    expect(filter.getAttribute('role')).toBeNull()
    expect(content.getAttribute('tabindex')).toBe('-1')
    expect(apple.getAttribute('tabindex')).toBe('-1')

    await user.type(filter, 'ban')
    await flush()
    expect(filter.value).toBe('ban')
    expect(filterUpdates).toHaveBeenLastCalledWith('ban')
    expect(filter.getAttribute('aria-activedescendant')).toBe(apple.id)

    await user.keyboard('{ArrowDown}')
    await flush()
    const banana = host.querySelector<HTMLElement>('[data-testid="banana"]')!
    expect(filter.getAttribute('aria-activedescendant')).toBe(banana.id)
    expect(document.activeElement).toBe(filter)

    await user.keyboard('{Enter}')
    await flush()
    expect(updates).toHaveBeenCalledWith('Banana')
  })

  it('wires group and label ARIA and renders hidden form inputs', async () => {
    const { host } = mountView(() => (
      <ListboxRoot name="fruit" defaultValue="Apple">
        <ListboxContent>
          <ListboxGroup data-testid="group">
            <ListboxGroupLabel data-testid="label">
              Fruits
            </ListboxGroupLabel>
            <ListboxItem value="Apple">Apple</ListboxItem>
          </ListboxGroup>
        </ListboxContent>
      </ListboxRoot>
    ))
    const group = host.querySelector<HTMLElement>('[data-testid="group"]')!
    const label = host.querySelector<HTMLElement>('[data-testid="label"]')!
    expect(group.getAttribute('role')).toBe('group')
    expect(group.getAttribute('aria-labelledby')).toBe(label.id)
    const hidden = host.querySelectorAll<HTMLInputElement>('input[type="text"]')
    expect(hidden.length).toBe(1)
    expect(hidden[0].name).toBe('fruit')
    expect(hidden[0].value).toBe('Apple')
    expect(hidden[0].getAttribute('aria-hidden')).toBe('true')
  })

  it('honours controlled values and accepts custom comparators', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <ListboxRoot
        modelValue={{ id: 1 }}
        by="id"
        onUpdateModelValue={updates}
      >
        <ListboxContent>
          <ListboxItem value={{ id: 1 }} data-testid="one">
            One
          </ListboxItem>
          <ListboxItem value={{ id: 2 }} data-testid="two">
            Two
          </ListboxItem>
        </ListboxContent>
      </ListboxRoot>
    ))
    const two = host.querySelector<HTMLElement>('[data-testid="two"]')!
    await user.click(two)
    await flush()
    expect(updates).toHaveBeenCalledWith({ id: 2 })
    // Controlled parent did not accept the update, so selection stays put.
    expect(two.getAttribute('aria-selected')).toBe('false')
  })
})
