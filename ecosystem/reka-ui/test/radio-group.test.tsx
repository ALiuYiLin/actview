import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
} from '@actview/reka-ui/radio-group'
import { cleanupMounted, flush, mount, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function RadioGroupExample(props: {
  defaultValue?: string
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  loop?: boolean
  disabled?: boolean
  disableB?: boolean
  name?: string
  required?: boolean
  onUpdate?: (value: string) => void
}) {
  return (
    <RadioGroupRoot
      defaultValue={props.defaultValue}
      orientation={props.orientation}
      dir={props.dir}
      loop={props.loop}
      disabled={props.disabled}
      name={props.name}
      required={props.required}
      onUpdateModelValue={props.onUpdate}
    >
      <RadioGroupItem value="a" data-testid="radio-a">
        <RadioGroupIndicator data-testid="indicator-a">•</RadioGroupIndicator>
        A
      </RadioGroupItem>
      <RadioGroupItem
        value="b"
        data-testid="radio-b"
        disabled={props.disableB}
      >
        <RadioGroupIndicator data-testid="indicator-b">•</RadioGroupIndicator>
        B
      </RadioGroupItem>
      <RadioGroupItem value="c" data-testid="radio-c">
        <RadioGroupIndicator data-testid="indicator-c">•</RadioGroupIndicator>
        C
      </RadioGroupItem>
    </RadioGroupRoot>
  )
}

describe('RadioGroup', () => {
  it('renders radiogroup and radio semantics, roving tab stops and indicators', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <RadioGroupExample
        defaultValue="a"
        orientation="vertical"
        onUpdate={changes}
      />
    ))
    await flush()
    const group = host.querySelector<HTMLElement>('[role="radiogroup"]')!
    const radios = Array.from(
      host.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    )
    const [first, second, third] = radios

    expect(group.getAttribute('aria-orientation')).toBe('vertical')
    expect(group.getAttribute('data-orientation')).toBe('vertical')
    expect(radios).toHaveLength(3)
    expect(first.getAttribute('aria-checked')).toBe('true')
    expect(second.getAttribute('aria-checked')).toBe('false')
    expect(third.getAttribute('aria-checked')).toBe('false')
    expect(radios.map((radio) => radio.tabIndex)).toEqual([0, -1, -1])
    expect(host.querySelector('[data-testid="indicator-a"]')).not.toBeNull()
    expect(host.querySelector('[data-testid="indicator-b"]')).toBeNull()

    await user.click(second)
    await flush()
    expect(changes).toHaveBeenCalledWith('b')
    expect(first.getAttribute('aria-checked')).toBe('false')
    expect(second.getAttribute('aria-checked')).toBe('true')
    expect(radios.map((radio) => radio.tabIndex)).toEqual([-1, 0, -1])
    expect(host.querySelector('[data-testid="indicator-a"]')).toBeNull()
    expect(host.querySelector('[data-testid="indicator-b"]')?.textContent).toBe('•')
  })

  it('selects the focused radio during arrow navigation and loops by default', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <RadioGroupExample defaultValue="a" orientation="vertical" />
    ))
    const radios = Array.from(
      host.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    )
    radios[0].focus()

    await user.keyboard('{ArrowDown}')
    await flush()
    expect(document.activeElement).toBe(radios[1])
    expect(radios[1].getAttribute('aria-checked')).toBe('true')
    expect(radios[0].getAttribute('aria-checked')).toBe('false')

    await user.keyboard('{ArrowDown}')
    await flush()
    expect(document.activeElement).toBe(radios[2])
    expect(radios[2].getAttribute('aria-checked')).toBe('true')

    await user.keyboard('{ArrowDown}')
    await flush()
    expect(document.activeElement).toBe(radios[0])
    expect(radios[0].getAttribute('aria-checked')).toBe('true')

    await user.keyboard('{ArrowUp}')
    await flush()
    expect(document.activeElement).toBe(radios[2])
    expect(radios[2].getAttribute('aria-checked')).toBe('true')
  })

  it('skips disabled items and can disable loop wrapping', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <RadioGroupExample
        defaultValue="a"
        orientation="vertical"
        disableB
        loop={false}
      />
    ))
    const radios = Array.from(
      host.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    )
    expect(radios[1].disabled).toBe(true)
    expect(radios[1].getAttribute('data-disabled')).toBe('')

    radios[0].focus()
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(radios[2])
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(radios[2])
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(radios[0])
  })

  it('uses RTL horizontal directions and honours loop=false', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <RadioGroupExample
        defaultValue="b"
        orientation="horizontal"
        dir="rtl"
        loop={false}
      />
    ))
    const radios = Array.from(
      host.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    )
    radios[1].focus()

    await user.keyboard('{ArrowLeft}')
    await flush()
    expect(document.activeElement).toBe(radios[2])
    expect(radios[2].getAttribute('aria-checked')).toBe('true')

    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(radios[2])
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(document.activeElement).toBe(radios[1])
    expect(radios[1].getAttribute('aria-checked')).toBe('true')
  })

  it('rejects updates when controlled and disables all items from the root', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    function Controlled() {
      return (
        <RadioGroupRoot
          modelValue="a"
          orientation="vertical"
          onUpdateModelValue={changes}
        >
          <RadioGroupItem value="a">A</RadioGroupItem>
          <RadioGroupItem value="b">B</RadioGroupItem>
        </RadioGroupRoot>
      )
    }
    const controlled = mount(Controlled)
    await flush()
    const controlledRadios = Array.from(
      controlled.host.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    )
    await user.click(controlledRadios[1])
    await flush()
    expect(changes).toHaveBeenCalledWith('b')
    expect(controlledRadios[0].getAttribute('aria-checked')).toBe('true')
    expect(controlledRadios[1].getAttribute('aria-checked')).toBe('false')

    const disabled = mountView(() => (
      <RadioGroupExample defaultValue="a" disabled />
    ))
    const disabledRadios = Array.from(
      disabled.host.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    )
    expect(disabledRadios.every((radio) => radio.disabled)).toBe(true)
    expect(disabledRadios.every((radio) => radio.tabIndex === -1)).toBe(true)
    expect(
      disabled.host
        .querySelector('[role="radiogroup"]')
        ?.getAttribute('data-disabled'),
    ).toBe('')
  })

  it('submits the selected scalar through a required hidden input', async () => {
    const user = userEvent.setup()
    function Form() {
      return (
        <form data-testid="form">
          <RadioGroupExample
            defaultValue="a"
            orientation="vertical"
            name="choice"
            required
          />
        </form>
      )
    }
    const { host } = mount(Form)
    await flush()
    const form = host.querySelector<HTMLFormElement>('[data-testid="form"]')!
    const hidden = host.querySelector<HTMLInputElement>(
      'input[type="text"][name="choice"]',
    )!
    const group = host.querySelector<HTMLElement>('[role="radiogroup"]')!

    expect(hidden.value).toBe('a')
    expect(hidden.required).toBe(true)
    expect(group.getAttribute('aria-required')).toBe('true')
    expect(
      host.querySelector<HTMLButtonElement>('[role="radio"]')?.getAttribute(
        'aria-required',
      ),
    ).toBe('true')
    expect(new FormData(form).get('choice')).toBe('a')

    await user.click(
      host.querySelectorAll<HTMLButtonElement>('[role="radio"]')[1],
    )
    await flush()
    expect(hidden.value).toBe('b')
    expect(new FormData(form).get('choice')).toBe('b')
  })

  it('exposes checked, disabled and required through children scopes', async () => {
    const user = userEvent.setup()
    function Scoped() {
      return (
        <RadioGroupRoot defaultValue="a" required orientation="vertical">
          {({ modelValue }) => (
            <>
              <span data-testid="group-value">{String(modelValue)}</span>
              <RadioGroupItem value="a">
                {({ checked, disabled, required }) => (
                  <span data-testid="item-scope">
                    {String(checked)}/{String(disabled)}/{String(required)}
                  </span>
                )}
              </RadioGroupItem>
              <RadioGroupItem value="b">
                {({ checked, disabled, required }) => (
                  <span data-testid="item-scope-b">
                    {String(checked)}/{String(disabled)}/{String(required)}
                  </span>
                )}
              </RadioGroupItem>
            </>
          )}
        </RadioGroupRoot>
      )
    }
    const { host } = mount(Scoped)
    const second = host.querySelectorAll<HTMLButtonElement>('[role="radio"]')[1]
    expect(host.querySelector('[data-testid="group-value"]')?.textContent).toBe('a')
    expect(host.querySelector('[data-testid="item-scope"]')?.textContent).toBe(
      'true/false/true',
    )
    expect(host.querySelector('[data-testid="item-scope-b"]')?.textContent).toBe(
      'false/false/true',
    )

    await user.click(second)
    await flush()
    expect(host.querySelector('[data-testid="group-value"]')?.textContent).toBe('b')
    expect(host.querySelector('[data-testid="item-scope-b"]')?.textContent).toBe(
      'true/false/true',
    )
  })
})
