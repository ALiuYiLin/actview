import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  CheckboxGroupRoot,
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function CheckboxGroupExample(props: {
  defaultValue?: any[]
  allValues?: any[]
  max?: number
  disabled?: boolean
  required?: boolean
  name?: string
  rovingFocus?: boolean
  orientation?: 'horizontal' | 'vertical'
  loop?: boolean
  parent?: boolean
  disabledC?: boolean
  onUpdate?: (value: any[]) => void
}) {
  return (
    <CheckboxGroupRoot
      defaultValue={props.defaultValue}
      allValues={props.allValues}
      max={props.max}
      disabled={props.disabled}
      required={props.required}
      name={props.name}
      rovingFocus={props.rovingFocus}
      orientation={props.orientation}
      loop={props.loop}
      onUpdateModelValue={props.onUpdate}
    >
      {({ modelValue }) => (
        <div>
          <span data-testid="group-value">{JSON.stringify(modelValue)}</span>
          {props.parent ? (
            <CheckboxRoot
              parent
              id="cb-parent"
              data-testid="parent"
              aria-label="All items"
            >
              {({ state }) => (
                <span data-testid="parent-state">{String(state)}</span>
              )}
            </CheckboxRoot>
          ) : null}
          <CheckboxRoot
            value="a"
            id="cb-a"
            data-testid="cb-a"
            aria-label="A"
          >
            A
          </CheckboxRoot>
          <CheckboxRoot
            value="b"
            id="cb-b"
            data-testid="cb-b"
            aria-label="B"
          >
            B
          </CheckboxRoot>
          <CheckboxRoot
            value="c"
            id="cb-c"
            data-testid="cb-c"
            aria-label="C"
            disabled={props.disabledC}
          >
            C
          </CheckboxRoot>
        </div>
      )}
    </CheckboxGroupRoot>
  )
}

describe('CheckboxGroup', () => {
  it('shares a value array, uses the first enabled item as the tab stop and reports changes', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <CheckboxGroupExample
        defaultValue={['b']}
        orientation="horizontal"
        onUpdate={changes}
      />
    ))
    await flush()
    const a = host.querySelector<HTMLButtonElement>('[data-testid="cb-a"]')!
    const b = host.querySelector<HTMLButtonElement>('[data-testid="cb-b"]')!
    const c = host.querySelector<HTMLButtonElement>('[data-testid="cb-c"]')!
    const root = host.querySelector<HTMLElement>('[data-orientation="horizontal"]')!

    expect(root.getAttribute('dir')).toBe('ltr')
    expect(a.getAttribute('aria-checked')).toBe('false')
    expect(b.getAttribute('aria-checked')).toBe('true')
    expect(c.getAttribute('aria-checked')).toBe('false')
    expect([a.tabIndex, b.tabIndex, c.tabIndex]).toEqual([0, -1, -1])
    expect(host.querySelector('[data-testid="group-value"]')?.textContent).toBe(
      '["b"]',
    )

    await user.click(a)
    await flush()
    expect(changes).toHaveBeenLastCalledWith(['b', 'a'])
    expect(a.getAttribute('aria-checked')).toBe('true')
    expect([a.tabIndex, b.tabIndex, c.tabIndex]).toEqual([0, -1, -1])
    expect(host.querySelector('[data-testid="group-value"]')?.textContent).toBe(
      '["b","a"]',
    )

    await user.click(b)
    await flush()
    expect(changes).toHaveBeenLastCalledWith(['a'])
    expect(host.querySelector('[data-testid="group-value"]')?.textContent).toBe(
      '["a"]',
    )
  })

  it('lets roving focus move independently from checked state', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <CheckboxGroupExample defaultValue={['c']} orientation="horizontal" />
    ))
    const a = host.querySelector<HTMLButtonElement>('[data-testid="cb-a"]')!
    const b = host.querySelector<HTMLButtonElement>('[data-testid="cb-b"]')!
    const c = host.querySelector<HTMLButtonElement>('[data-testid="cb-c"]')!

    expect([a.tabIndex, b.tabIndex, c.tabIndex]).toEqual([0, -1, -1])
    a.focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.activeElement).toBe(b)
    expect([a.tabIndex, b.tabIndex, c.tabIndex]).toEqual([-1, 0, -1])
    expect(c.getAttribute('aria-checked')).toBe('true')

    await user.keyboard('{End}')
    expect(document.activeElement).toBe(c)
    await user.keyboard('{Home}')
    expect(document.activeElement).toBe(a)
  })

  it('leaves every item tabbable when rovingFocus is false', async () => {
    const { host } = mountView(() => (
      <CheckboxGroupExample rovingFocus={false} orientation="horizontal" />
    ))
    const items = Array.from(
      host.querySelectorAll<HTMLButtonElement>('[role="checkbox"]'),
    )
    expect(items.map((item) => item.tabIndex)).toEqual([0, 0, 0])
  })

  it('derives parent mixed and checked states and toggles all enabled values', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <CheckboxGroupExample
        parent
        allValues={['a', 'b', 'c']}
        defaultValue={['c']}
        disabledC
        orientation="vertical"
        onUpdate={changes}
      />
    ))
    await flush()
    const parent = host.querySelector<HTMLButtonElement>('[data-testid="parent"]')!
    const a = host.querySelector<HTMLButtonElement>('[data-testid="cb-a"]')!
    const b = host.querySelector<HTMLButtonElement>('[data-testid="cb-b"]')!
    const c = host.querySelector<HTMLButtonElement>('[data-testid="cb-c"]')!

    expect(parent.getAttribute('aria-checked')).toBe('mixed')
    expect(host.querySelector('[data-testid="parent-state"]')?.textContent).toBe(
      'indeterminate',
    )
    expect(parent.getAttribute('aria-controls')).toBe('cb-a cb-b cb-c')
    expect(c.disabled).toBe(true)
    expect(c.getAttribute('aria-checked')).toBe('true')

    await user.click(parent)
    await flush()
    expect(changes).toHaveBeenLastCalledWith(['c', 'a', 'b'])
    expect(parent.getAttribute('aria-checked')).toBe('true')
    expect(host.querySelector('[data-testid="parent-state"]')?.textContent).toBe(
      'true',
    )

    await user.click(parent)
    await flush()
    expect(changes).toHaveBeenLastCalledWith(['c'])
    expect(parent.getAttribute('aria-checked')).toBe('mixed')
    expect(c.disabled).toBe(true)
    expect(c.getAttribute('aria-checked')).toBe('true')
    expect(a.getAttribute('aria-checked')).toBe('false')
    expect(b.getAttribute('aria-checked')).toBe('false')
  })

  it('caps parent selection at max and keeps over-limit items focusable but aria-disabled', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <CheckboxGroupExample
        parent
        allValues={['a', 'b']}
        max={1}
        orientation="vertical"
        onUpdate={changes}
      />
    ))
    await flush()
    const parent = host.querySelector<HTMLButtonElement>('[data-testid="parent"]')!
    const a = host.querySelector<HTMLButtonElement>('[data-testid="cb-a"]')!
    const b = host.querySelector<HTMLButtonElement>('[data-testid="cb-b"]')!

    await user.click(parent)
    await flush()
    expect(changes).toHaveBeenLastCalledWith(['a'])
    expect(parent.getAttribute('aria-checked')).toBe('mixed')

    await user.click(parent)
    await flush()
    expect(changes).toHaveBeenLastCalledWith([])

    await user.click(a)
    await flush()
    expect(a.getAttribute('aria-checked')).toBe('true')
    expect(b.getAttribute('aria-checked')).toBe('false')
    expect(b.getAttribute('aria-disabled')).toBe('true')
    expect(b.hasAttribute('data-disabled')).toBe(false)
    expect(b.disabled).toBe(false)
    expect(b.tabIndex).toBe(-1)

    a.focus()
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(b)
    await user.keyboard(' ')
    await flush()
    expect(a.getAttribute('aria-checked')).toBe('true')
    expect(b.getAttribute('aria-checked')).toBe('false')
    expect(host.querySelector('[data-testid="group-value"]')?.textContent).toBe(
      '["a"]',
    )
  })

  it('rejects controlled updates without changing local state', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function Controlled() {
      return (
        <CheckboxGroupRoot
          modelValue={['a']}
          orientation="horizontal"
          onUpdateModelValue={changes}
        >
          <CheckboxRoot value="a" data-testid="cb-a" aria-label="A" />
          <CheckboxRoot value="b" data-testid="cb-b" aria-label="B" />
        </CheckboxGroupRoot>
      )
    }
    const { host } = mount(Controlled)
    const b = host.querySelector<HTMLButtonElement>('[data-testid="cb-b"]')!
    await user.click(b)
    await flush()
    expect(changes).toHaveBeenCalledWith(['a', 'b'])
    expect(
      host.querySelector('[data-testid="cb-a"]')?.getAttribute('aria-checked'),
    ).toBe('true')
    expect(b.getAttribute('aria-checked')).toBe('false')
  })

  it('serializes scalar and object arrays with indexed field names', async () => {
    function Forms() {
      return (
        <div>
          <form data-testid="scalars">
            <CheckboxGroupExample
              name="tags"
              defaultValue={['a', 'b']}
              orientation="vertical"
            />
          </form>
          <form data-testid="objects">
            <CheckboxGroupRoot
              name="people"
              defaultValue={[
                { name: 'Ada', role: 'engineer' },
                { name: 'Grace', role: 'lead' },
              ]}
              orientation="vertical"
            >
              <CheckboxRoot
                value={1}
                aria-label="First person"
              />
              <CheckboxRoot
                value={2}
                aria-label="Second person"
              />
            </CheckboxGroupRoot>
          </form>
        </div>
      )
    }
    const { host } = mount(Forms)
    await flush()
    const scalars = host.querySelector<HTMLFormElement>('[data-testid="scalars"]')!
    const objects = host.querySelector<HTMLFormElement>('[data-testid="objects"]')!
    const scalarInputs = scalars.querySelectorAll<HTMLInputElement>(
      'input[type="text"]',
    )
    const objectInputs = objects.querySelectorAll<HTMLInputElement>(
      'input[type="text"]',
    )

    expect([...new FormData(scalars)]).toEqual([
      ['tags[0]', 'a'],
      ['tags[1]', 'b'],
    ])
    expect([...objectInputs].map((input) => input.name)).toEqual([
      'people[0][name]',
      'people[0][role]',
      'people[1][name]',
      'people[1][role]',
    ])
    expect([...new FormData(objects)]).toEqual([
      ['people[0][name]', 'Ada'],
      ['people[0][role]', 'engineer'],
      ['people[1][name]', 'Grace'],
      ['people[1][role]', 'lead'],
    ])
    expect(scalarInputs).toHaveLength(2)
    expect(scalarInputs[0].getAttribute('aria-hidden')).toBe('true')
    expect(scalarInputs[0].tabIndex).toBe(-1)
  })

  it('renders a required empty field and omits disabled groups from FormData', async () => {
    function Forms() {
      return (
        <div>
          <form data-testid="required">
            <CheckboxGroupRoot name="requiredTags" required orientation="vertical">
              <CheckboxRoot value="a" aria-label="A" />
            </CheckboxGroupRoot>
          </form>
          <form data-testid="required-no-name">
            <CheckboxGroupRoot required orientation="vertical">
              <CheckboxRoot value="a" aria-label="A" />
            </CheckboxGroupRoot>
          </form>
          <form data-testid="disabled">
            <CheckboxGroupRoot
              name="disabledTags"
              defaultValue={['a']}
              disabled
              orientation="vertical"
            >
              <CheckboxRoot value="a" aria-label="A" />
            </CheckboxGroupRoot>
          </form>
        </div>
      )
    }
    const { host } = mount(Forms)
    await flush()
    const required = host.querySelector<HTMLFormElement>('[data-testid="required"]')!
    const requiredNoName = host.querySelector<HTMLFormElement>(
      '[data-testid="required-no-name"]',
    )!
    const disabled = host.querySelector<HTMLFormElement>('[data-testid="disabled"]')!

    const requiredInput = required.querySelector<HTMLInputElement>(
      'input[type="text"]',
    )!
    expect(requiredInput.name).toBe('requiredTags')
    expect(requiredInput.value).toBe('')
    expect(requiredInput.required).toBe(true)
    expect(requiredInput.disabled).toBe(false)
    expect([...new FormData(required)]).toEqual([['requiredTags', '']])

    const unnamed = requiredNoName.querySelector<HTMLInputElement>(
      'input[type="text"]',
    )!
    expect(unnamed.getAttribute('name')).toBe('')
    expect(unnamed.required).toBe(true)

    expect([...new FormData(disabled)]).toEqual([])
    expect(
      [...disabled.querySelectorAll<HTMLInputElement>('input')].every(
        (input) => input.disabled,
      ),
    ).toBe(true)
  })

  it('passes group and item scope state to function children', async () => {
    const user = userEvent.setup()
    function Scoped() {
      return (
        <CheckboxGroupRoot defaultValue={['a']} orientation="vertical">
          {({ modelValue }) => (
            <>
              <span data-testid="scope-group">{JSON.stringify(modelValue)}</span>
              <CheckboxRoot value="a" id="scoped-a">
                {({ state, modelValue }) => (
                  <span data-testid="scope-a">
                    {String(state)}/{String(modelValue)}
                  </span>
                )}
              </CheckboxRoot>
              <CheckboxRoot value="b" id="scoped-b">
                {({ state, modelValue }) => (
                  <span data-testid="scope-b">
                    {String(state)}/{String(modelValue)}
                  </span>
                )}
              </CheckboxRoot>
            </>
          )}
        </CheckboxGroupRoot>
      )
    }
    const { host } = mount(Scoped)
    await flush()
    expect(host.querySelector('[data-testid="scope-group"]')?.textContent).toBe(
      '["a"]',
    )
    expect(host.querySelector('[data-testid="scope-a"]')?.textContent).toBe(
      'true/true',
    )
    expect(host.querySelector('[data-testid="scope-b"]')?.textContent).toBe(
      'false/false',
    )

    await user.click(
      host.querySelectorAll<HTMLButtonElement>('[role="checkbox"]')[1],
    )
    await flush()
  })
})
