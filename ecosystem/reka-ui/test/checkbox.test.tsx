import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import { CheckboxIndicator, CheckboxRoot } from '@actview/reka-ui/checkbox'
import { cleanupMounted, flush, mount } from './render'

afterEach(() => {
  cleanupMounted()
})

describe('Checkbox', () => {
  it('toggles uncontrolled state and reflects data-state / aria-checked', async () => {
    const user = userEvent.setup()
    function App() {
      return (
        <CheckboxRoot aria-label="Accept terms">
          <CheckboxIndicator data-testid="indicator">✓</CheckboxIndicator>
        </CheckboxRoot>
      )
    }
    const { host } = mount(App)
    const root = host.querySelector<HTMLButtonElement>('[role="checkbox"]')!

    expect(root.getAttribute('aria-checked')).toBe('false')
    expect(root.getAttribute('data-state')).toBe('unchecked')
    expect(host.querySelector('[data-testid="indicator"]')).toBeNull()

    await user.click(root)
    await flush()

    expect(root.getAttribute('aria-checked')).toBe('true')
    expect(root.getAttribute('data-state')).toBe('checked')
    expect(host.querySelector('[data-testid="indicator"]')?.textContent).toBe(
      '✓',
    )

    await user.click(root)
    await flush()
    expect(root.getAttribute('aria-checked')).toBe('false')
    expect(host.querySelector('[data-testid="indicator"]')).toBeNull()
  })

  it('supports controlled updates and reports each accepted change', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function App() {
      const value = ref(false)
      return (
        <CheckboxRoot
          aria-label="Controlled"
          modelValue={value.value}
          onUpdateModelValue={(next) => {
            changes(next)
            value.value = next as boolean
          }}
        />
      )
    }
    const { host } = mount(App)
    const root = host.querySelector<HTMLElement>('[role="checkbox"]')!

    await user.click(root)
    await flush()
    expect(changes).toHaveBeenCalledTimes(1)
    expect(changes).toHaveBeenCalledWith(true)
    expect(root.getAttribute('aria-checked')).toBe('true')
  })

  it('does not mirror a refused controlled update', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function App() {
      return (
        <CheckboxRoot
          aria-label="Refused"
          modelValue={false}
          onUpdateModelValue={changes}
        />
      )
    }
    const { host } = mount(App)
    const root = host.querySelector<HTMLElement>('[role="checkbox"]')!

    await user.click(root)
    await flush()
    expect(changes).toHaveBeenCalledWith(true)
    expect(root.getAttribute('aria-checked')).toBe('false')

    await user.click(root)
    await flush()
    expect(changes).toHaveBeenCalledTimes(2)
    expect(root.getAttribute('aria-checked')).toBe('false')
  })

  it('supports custom true/false values and indeterminate state', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function App() {
      return (
        <CheckboxRoot
          aria-label="Custom"
          defaultValue="indeterminate"
          trueValue="yes"
          falseValue="no"
          onUpdateModelValue={changes}
        />
      )
    }
    const { host } = mount(App)
    const root = host.querySelector<HTMLElement>('[role="checkbox"]')!
    expect(root.getAttribute('aria-checked')).toBe('mixed')
    expect(root.getAttribute('data-state')).toBe('indeterminate')

    await user.click(root)
    await flush()
    expect(changes).toHaveBeenCalledWith('yes')
    expect(root.getAttribute('aria-checked')).toBe('true')

    await user.click(root)
    await flush()
    expect(changes).toHaveBeenLastCalledWith('no')
    expect(root.getAttribute('aria-checked')).toBe('false')
  })

  it('marks disabled asChild targets with aria-disabled and blocks toggling', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function App() {
      return (
        <CheckboxRoot
          asChild
          disabled
          class="from-root"
          onUpdateModelValue={changes}
        >
          <span data-testid="box" class="from-child" />
        </CheckboxRoot>
      )
    }
    const { host } = mount(App)
    const box = host.querySelector<HTMLElement>('[data-testid="box"]')!
    expect(box.getAttribute('role')).toBe('checkbox')
    expect(box.getAttribute('aria-disabled')).toBe('true')
    expect(box.hasAttribute('disabled')).toBe(false)
    expect(box.classList.contains('from-root')).toBe(true)
    expect(box.classList.contains('from-child')).toBe(true)

    await user.click(box)
    expect(changes).not.toHaveBeenCalled()
  })

  it('renders state through function children', async () => {
    const user = userEvent.setup()
    function App() {
      return (
        <CheckboxRoot aria-label="State renderer">
          {({ state }) => <span data-testid="state">{String(state)}</span>}
        </CheckboxRoot>
      )
    }
    const { host } = mount(App)
    const root = host.querySelector<HTMLButtonElement>('[role="checkbox"]')!
    expect(host.querySelector('[data-testid="state"]')?.textContent).toBe(
      'false',
    )

    await user.click(root)
    await flush()
    expect(host.querySelector('[data-testid="state"]')?.textContent).toBe(
      'true',
    )
  })

  it('mirrors checked state to a hidden input for form submission', async () => {
    const user = userEvent.setup()
    function App() {
      return (
        <form data-testid="form">
          <CheckboxRoot aria-label="Accept" name="accept" value="yes" />
        </form>
      )
    }
    const { host } = mount(App)
    const form = host.querySelector<HTMLFormElement>('[data-testid="form"]')!
    const hidden = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!
    const root = host.querySelector<HTMLElement>('[role="checkbox"]')!
    const data = () => new FormData(form)

    expect(hidden.getAttribute('name')).toBe('accept')
    expect(hidden.getAttribute('value')).toBe('yes')
    expect(hidden.checked).toBe(false)
    expect(data().get('accept')).toBeNull()

    await user.click(root)
    await flush()
    expect(hidden.checked).toBe(true)
    expect(data().get('accept')).toBe('yes')
  })
})
