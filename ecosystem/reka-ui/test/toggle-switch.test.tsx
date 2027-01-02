import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import { Toggle } from '@actview/reka-ui/toggle'
import { SwitchRoot, SwitchThumb } from '@actview/reka-ui/switch'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

describe('Toggle', () => {
  it('toggles uncontrolled pressed state and reports changes', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <Toggle aria-label="Bold" onUpdateModelValue={changes}>
        B
      </Toggle>
    ))
    const root = host.querySelector<HTMLButtonElement>('button')!
    expect(root.type).toBe('button')
    expect(root.getAttribute('aria-pressed')).toBe('false')
    expect(root.getAttribute('data-state')).toBe('off')

    await user.click(root)
    await flush()
    expect(changes).toHaveBeenLastCalledWith(true)
    expect(root.getAttribute('aria-pressed')).toBe('true')
    expect(root.getAttribute('data-state')).toBe('on')

    await user.click(root)
    await flush()
    expect(changes).toHaveBeenLastCalledWith(false)
    expect(root.getAttribute('aria-pressed')).toBe('false')
  })

  it('does not change a refused controlled value', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <Toggle
        aria-label="Italic"
        modelValue={false}
        onUpdateModelValue={changes}
      />
    ))
    const root = host.querySelector<HTMLElement>('button')!
    await user.click(root)
    await flush()
    expect(changes).toHaveBeenCalledWith(true)
    expect(root.getAttribute('aria-pressed')).toBe('false')
  })

  it('renders state through function children and cancels on preventDefault', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <Toggle
        aria-label="Underline"
        onClick={(event: MouseEvent) => event.preventDefault()}
      >
        {({ state, pressed, disabled }) => (
          <span data-testid="scope">
            {state}:{String(pressed)}:{String(disabled)}
          </span>
        )}
      </Toggle>
    ))
    const scope = host.querySelector('[data-testid="scope"]')!
    expect(scope.textContent).toBe('off:false:false')
    await user.click(host.querySelector('button')!)
    await flush()
    expect(scope.textContent).toBe('off:false:false')
  })

  it('exposes disabled through aria-disabled on asChild and blocks clicks', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <Toggle
        asChild
        disabled
        aria-label="Underline"
        class="from-toggle"
        onUpdateModelValue={changes}
      >
        <span data-testid="custom" class="from-child" />
      </Toggle>
    ))
    const custom = host.querySelector<HTMLElement>('[data-testid="custom"]')!
    expect(custom.getAttribute('aria-disabled')).toBe('true')
    expect(custom.hasAttribute('disabled')).toBe(false)
    expect(custom.classList.contains('from-toggle')).toBe(true)
    expect(custom.classList.contains('from-child')).toBe(true)
    await user.click(custom)
    expect(changes).not.toHaveBeenCalled()
  })

  it('submits true only while pressed through its hidden input', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <form data-testid="form">
        <Toggle aria-label="Bold" name="bold">
          B
        </Toggle>
      </form>
    ))
    const form = host.querySelector<HTMLFormElement>('[data-testid="form"]')!
    const root = host.querySelector<HTMLButtonElement>('button')!
    const hidden = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!
    expect(hidden.getAttribute('name')).toBe('bold')
    expect(hidden.checked).toBe(false)
    expect(new FormData(form).get('bold')).toBeNull()

    await user.click(root)
    await flush()
    expect(hidden.checked).toBe(true)
    expect(hidden.getAttribute('value')).toBe('true')
    expect(new FormData(form).get('bold')).toBe('true')
  })
})

describe('Switch', () => {
  it('toggles role=switch, aria-checked, thumb state and callback', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <SwitchRoot aria-label="Airplane mode" onUpdateModelValue={changes}>
        <SwitchThumb data-testid="thumb" />
      </SwitchRoot>
    ))
    const root = host.querySelector<HTMLButtonElement>('[role="switch"]')!
    const thumb = host.querySelector<HTMLElement>('[data-testid="thumb"]')!
    expect(root.type).toBe('button')
    expect(root.getAttribute('aria-checked')).toBe('false')
    expect(root.getAttribute('data-state')).toBe('unchecked')
    expect(thumb.getAttribute('data-state')).toBe('unchecked')

    await user.click(root)
    await flush()
    expect(changes).toHaveBeenLastCalledWith(true)
    expect(root.getAttribute('aria-checked')).toBe('true')
    expect(root.getAttribute('data-state')).toBe('checked')
    expect(thumb.getAttribute('data-state')).toBe('checked')
  })

  it('supports custom true/false values with a controlled ref', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function App() {
      const value = ref<'on' | 'off'>('off')
      return (
        <div>
          <span data-testid="value">{value.value}</span>
          <SwitchRoot
            aria-label="Custom"
            modelValue={value.value}
            trueValue="on"
            falseValue="off"
            onUpdateModelValue={(next) => {
              changes(next)
              value.value = next === 'on' ? 'on' : 'off'
            }}
          />
        </div>
      )
    }
    const { host } = mountView(() => <App />)
    const root = host.querySelector<HTMLElement>('[role="switch"]')!
    await user.click(root)
    await flush()
    expect(changes).toHaveBeenLastCalledWith('on')
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe('on')
    expect(root.getAttribute('aria-checked')).toBe('true')
  })

  it('toggles once on Enter and once on Space in a keyboard interaction', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <SwitchRoot aria-label="Keyboard switch" onUpdateModelValue={changes} />
    ))
    const root = host.querySelector<HTMLElement>('[role="switch"]')!
    root.focus()

    await user.keyboard('{Enter}')
    await flush()
    expect(root.getAttribute('aria-checked')).toBe('true')
    expect(changes).toHaveBeenCalledTimes(1)

    await user.keyboard(' ')
    await flush()
    expect(root.getAttribute('aria-checked')).toBe('false')
    expect(changes).toHaveBeenCalledTimes(2)
  })

  it('renders function children scope and a disabled asChild target', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <SwitchRoot
        asChild
        disabled
        aria-label="Custom"
        onUpdateModelValue={changes}
      >
        {({ modelValue, checked }) => (
          <span data-testid="switch">
            {String(modelValue)}:{String(checked)}
          </span>
        )}
      </SwitchRoot>
    ))
    const target = host.querySelector<HTMLElement>('[data-testid="switch"]')!
    expect(target.getAttribute('aria-disabled')).toBe('true')
    expect(target.getAttribute('role')).toBe('switch')
    expect(target.textContent).toBe('false:false')
    await user.click(target)
    expect(changes).not.toHaveBeenCalled()
  })

  it('submits a checked native checkbox twin with value', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <form data-testid="form">
        <SwitchRoot
          aria-label="Airplane mode"
          name="airplane"
          value="enabled"
          required
        />
      </form>
    ))
    const form = host.querySelector<HTMLFormElement>('[data-testid="form"]')!
    const root = host.querySelector<HTMLElement>('[role="switch"]')!
    const hidden = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!
    expect(root.getAttribute('aria-required')).toBe('true')
    expect(hidden.getAttribute('name')).toBe('airplane')
    expect(hidden.getAttribute('value')).toBe('enabled')
    expect(new FormData(form).get('airplane')).toBeNull()

    await user.click(root)
    await flush()
    expect(hidden.checked).toBe(true)
    expect(new FormData(form).get('airplane')).toBe('enabled')
  })
})
