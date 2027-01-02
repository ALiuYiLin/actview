import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import { renderToString } from 'actview'
import { PinInputInput, PinInputRoot } from '@actview/reka-ui/pin-input'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function visibleInputs(host: HTMLElement) {
  return Array.from(
    host.querySelectorAll<HTMLInputElement>('input:not([aria-hidden])'),
  )
}

function values(inputs: HTMLInputElement[]) {
  return inputs.map((input) => input.value)
}

describe('PinInputRoot and PinInputInput', () => {
  it('fills inputs left to right, moves focus, reports changes and completes', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const completes = vi.fn()
    const { host } = mountView(() => (
      <PinInputRoot
        placeholder="*"
        onUpdateModelValue={changes}
        onComplete={completes}
      >
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    const root = host.firstElementChild as HTMLElement
    expect(inputs).toHaveLength(5)
    expect(inputs.map((input) => input.getAttribute('aria-label'))).toEqual([
      'pin input 1 of 5',
      'pin input 2 of 5',
      'pin input 3 of 5',
      'pin input 4 of 5',
      'pin input 5 of 5',
    ])
    expect(inputs[0].hasAttribute('data-reka-pin-input')).toBe(true)
    expect(inputs[0].getAttribute('autocapitalize')).toBe('none')
    expect(inputs[0].getAttribute('autocomplete')).toBe('off')
    expect(inputs[0].getAttribute('inputmode')).toBe('text')
    expect(root.hasAttribute('data-complete')).toBe(false)

    await user.click(inputs[0])
    await user.keyboard('test')
    await flush()
    expect(values(inputs)).toEqual(['t', 'e', 's', 't', ''])
    expect(document.activeElement).toBe(inputs[4])
    expect(changes).toHaveBeenLastCalledWith(['t', 'e', 's', 't'])
    expect(completes).not.toHaveBeenCalled()

    await user.keyboard('x')
    await flush()
    expect(values(inputs)).toEqual(['t', 'e', 's', 't', 'x'])
    expect(document.activeElement).toBe(inputs[4])
    expect(completes).toHaveBeenLastCalledWith(['t', 'e', 's', 't', 'x'])
    expect(root.getAttribute('data-complete')).toBe('')
    expect(inputs[0].getAttribute('data-complete')).toBe('')
  })

  it('hides the focused empty placeholder and exposes mask/disabled attributes', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <PinInputRoot placeholder="*" mask>
        {[0, 1].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    expect(values(inputs)).toEqual(['', ''])
    expect(inputs.map((input) => input.placeholder)).toEqual(['*', '*'])
    expect(inputs.map((input) => input.type)).toEqual(['password', 'password'])

    await user.click(inputs[0])
    await flush()
    expect(inputs[0].placeholder).toBe('')
    expect(inputs[1].placeholder).toBe('*')
  })

  it('disables every input and the hidden form input through the root', async () => {
    const { host } = mountView(() => (
      <PinInputRoot name="pin" disabled>
        {[0, 1].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    expect(inputs.every((input) => input.disabled)).toBe(true)
    expect(inputs.every((input) => input.hasAttribute('data-disabled'))).toBe(
      true,
    )
    const hidden = host.querySelector<HTMLInputElement>(
      'input[aria-hidden="true"]',
    )!
    expect(hidden.disabled).toBe(true)
    expect(host.firstElementChild!.hasAttribute('data-disabled')).toBe(true)
  })

  it('handles Backspace and Delete without moving focus when clearing a filled box', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <PinInputRoot>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)

    await user.click(inputs[0])
    await user.keyboard('test')
    await flush()

    await user.click(inputs[3])
    await user.keyboard('{Backspace}')
    await flush()
    expect(values(inputs)).toEqual(['t', 'e', 's', '', ''])
    expect(document.activeElement).toBe(inputs[3])

    await user.keyboard('{Backspace}')
    await flush()
    expect(values(inputs)).toEqual(['t', 'e', '', '', ''])
    expect(document.activeElement).toBe(inputs[2])

    await user.click(inputs[1])
    await user.keyboard('{Delete}')
    await flush()
    expect(values(inputs)).toEqual(['t', '', '', '', ''])
    expect(document.activeElement).toBe(inputs[1])
  })

  it('pastes clipboard text starting at the focused box', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <PinInputRoot>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)

    await user.click(inputs[0])
    await user.paste('test')
    await flush()
    expect(values(inputs)).toEqual(['t', 'e', 's', 't', ''])
    expect(document.activeElement).toBe(inputs[4])
  })

  it('pastes clipboard text starting at a later box', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <PinInputRoot>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)

    await user.click(inputs[1])
    await user.paste('test')
    await flush()
    expect(values(inputs)).toEqual(['', 't', 'e', 's', 't'])
    expect(document.activeElement).toBe(inputs[4])
  })

  it('distributes multi-character input events across boxes', async () => {
    const { host } = mountView(() => (
      <PinInputRoot>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    inputs[0].focus()

    inputs[0].value = 'ab'
    inputs[0].dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        data: 'ab',
      }),
    )
    await flush()
    expect(values(inputs)).toEqual(['a', 'b', '', '', ''])
    expect(document.activeElement).toBe(inputs[2])
  })
})

describe('PinInput numeric mode', () => {
  it('ignores non-numeric typing and reports numeric model values', async () => {
    const user = userEvent.setup()
    const completes = vi.fn()
    const { host } = mountView(() => (
      <PinInputRoot type="number" onComplete={completes}>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    expect(inputs[0].getAttribute('inputmode')).toBe('numeric')
    expect(inputs[0].getAttribute('pattern')).toBe('[0-9]*')
    expect(inputs[0].type).toBe('text')

    await user.click(inputs[0])
    await user.keyboard('test')
    await flush()
    expect(values(inputs)).toEqual(['', '', '', '', ''])

    await user.keyboard('12345')
    await flush()
    expect(values(inputs)).toEqual(['1', '2', '3', '4', '5'])
    expect(completes).toHaveBeenLastCalledWith([1, 2, 3, 4, 5])

    await user.click(inputs[2])
    await user.keyboard('{Backspace}')
    await flush()
    expect(values(inputs)).toEqual(['1', '2', '', '4', '5'])
    expect(completes).toHaveBeenLastCalledWith([1, 2, 3, 4, 5])
  })

  it('leaves an explicit undefined gap when clearing a middle numeric box', async () => {
    const user = userEvent.setup()
    const changes = vi.fn()
    const { host } = mountView(() => (
      <PinInputRoot type="number" onUpdateModelValue={changes}>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    await user.click(inputs[0])
    await user.keyboard('12345')
    await flush()

    await user.click(inputs[2])
    await user.keyboard('{Backspace}')
    await flush()
    const last = changes.mock.calls.at(-1)?.[0]
    expect(last[0]).toBe(1)
    expect(last[1]).toBe(2)
    expect(last[2]).toBeUndefined()
    expect(last[3]).toBe(4)
    expect(last[4]).toBe(5)
    expect(values(inputs)).toEqual(['1', '2', '', '4', '5'])
  })

  it('accepts numeric characters from pasted mixed text and completes on zeros', async () => {
    const user = userEvent.setup()
    const completes = vi.fn()
    const { host } = mountView(() => (
      <PinInputRoot type="number" onComplete={completes}>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)

    await user.click(inputs[0])
    await user.paste('a1b2c3d4e5')
    await flush()
    expect(values(inputs)).toEqual(['1', '2', '3', '4', '5'])
    expect(completes).toHaveBeenLastCalledWith([1, 2, 3, 4, 5])

    await user.keyboard(
      '{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}',
    )
    await flush()
    expect(values(inputs)).toEqual(['', '', '', '', ''])
    await user.keyboard('00000')
    await flush()
    expect(values(inputs)).toEqual(['0', '0', '0', '0', '0'])
    expect(completes).toHaveBeenLastCalledWith([0, 0, 0, 0, 0])
  })
})

describe('PinInput OTP mode', () => {
  it('asks for a one-time code and redirects focus to the first empty box', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <PinInputRoot otp>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    expect(inputs[0].getAttribute('autocomplete')).toBe('one-time-code')

    inputs[0].blur()
    inputs[2].focus()
    expect(document.activeElement).toBe(inputs[0])

    await user.click(inputs[2])
    expect(document.activeElement).toBe(inputs[0])
    await user.keyboard('1')
    await flush()
    expect(document.activeElement).toBe(inputs[1])

    await user.click(inputs[3])
    expect(document.activeElement).toBe(inputs[1])
  })

  it('does not move past the first empty box with arrow keys', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <PinInputRoot otp>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    inputs[0].focus()

    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(inputs[0])
    await user.keyboard('{End}')
    expect(document.activeElement).toBe(inputs[0])

    await user.keyboard('12')
    await flush()
    expect(document.activeElement).toBe(inputs[2])
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(inputs[2])
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(document.activeElement).toBe(inputs[0])
    await user.keyboard('{End}')
    expect(document.activeElement).toBe(inputs[2])
  })

  it('allows Tab navigation between inputs without trapping focus', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <PinInputRoot otp>
        {[0, 1, 2, 3, 4].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    inputs[0].focus()

    await user.tab()
    expect(document.activeElement).toBe(inputs[1])
    await user.tab()
    expect(document.activeElement).toBe(inputs[2])
    await user.tab({ shift: true })
    expect(document.activeElement).toBe(inputs[1])
    await user.tab({ shift: true })
    expect(document.activeElement).toBe(inputs[0])
  })
})

describe('PinInput form integration and controlled state', () => {
  it('submits the concatenated value through its hidden input', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <form data-testid="form">
        <PinInputRoot name="pin" id="pin-hidden" defaultValue={['1', '2']}>
          {[0, 1, 2, 3].map((index) => (
            <PinInputInput key={index} index={index} />
          ))}
        </PinInputRoot>
      </form>
    ))
    await flush()
    const form = host.querySelector<HTMLFormElement>('form')!
    const inputs = visibleInputs(host)
    const hidden = host.querySelector<HTMLInputElement>(
      'input[aria-hidden="true"]',
    )!
    expect(values(inputs)).toEqual(['1', '2', '', ''])
    expect(hidden.id).toBe('pin-hidden')
    expect(hidden.name).toBe('pin')
    expect(hidden.getAttribute('tabindex')).toBe('-1')
    expect(hidden.value).toBe('12')
    expect(new FormData(form).get('pin')).toBe('12')

    await user.click(inputs[2])
    await user.keyboard('34')
    await flush()
    expect(values(inputs)).toEqual(['1', '2', '3', '4'])
    expect(hidden.value).toBe('1234')
    expect(new FormData(form).get('pin')).toBe('1234')

    hidden.focus()
    expect(document.activeElement).toBe(inputs[0])
  })

  it('marks the hidden input invalid until every box is filled when requireComplete is set', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <form>
        <PinInputRoot name="pin" required requireComplete>
          {[0, 1].map((index) => (
            <PinInputInput key={index} index={index} />
          ))}
        </PinInputRoot>
      </form>
    ))
    await flush()
    const inputs = visibleInputs(host)
    const hidden = host.querySelector<HTMLInputElement>(
      'input[aria-hidden="true"]',
    )!
    expect(hidden.required).toBe(true)
    expect(hidden.validationMessage).toBe('Please fill in every PIN field.')

    await user.click(inputs[0])
    await user.keyboard('12')
    await flush()
    expect(hidden.validationMessage).toBe('')
  })

  it('supports controlled modelValue and function children scope', async () => {
    const user = userEvent.setup()
    const value = ref<string[]>(['a'])
    const completes = vi.fn()
    const { host } = mountView(() => (
      <PinInputRoot
        modelValue={value.value}
        onUpdateModelValue={(next) => {
          value.value = next
        }}
        onComplete={completes}
      >
        {({ modelValue }) => (
          <>
            <span data-testid="model">{modelValue.join('')}</span>
            <PinInputInput index={0} />
            <PinInputInput index={1} />
          </>
        )}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    expect(host.querySelector('[data-testid="model"]')?.textContent).toBe('a')
    expect(values(inputs)).toEqual(['a', ''])

    await user.click(inputs[1])
    await user.keyboard('b')
    await flush()
    expect(value.value).toEqual(['a', 'b'])
    expect(values(inputs)).toEqual(['a', 'b'])
    expect(host.querySelector('[data-testid="model"]')?.textContent).toBe('ab')
    expect(completes).toHaveBeenLastCalledWith(['a', 'b'])
  })

  it('updates labels and completion when the input count changes', async () => {
    const count = ref(3)
    const completes = vi.fn()
    const { host } = mountView(() => (
      <PinInputRoot onComplete={completes}>
        {Array.from({ length: count.value }, (_, index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    let inputs = visibleInputs(host)
    expect(inputs.map((input) => input.getAttribute('aria-label'))).toEqual([
      'pin input 1 of 3',
      'pin input 2 of 3',
      'pin input 3 of 3',
    ])
    expect(host.firstElementChild!.hasAttribute('data-complete')).toBe(false)

    count.value = 2
    await flush()
    inputs = visibleInputs(host)
    expect(inputs.map((input) => input.getAttribute('aria-label'))).toEqual([
      'pin input 1 of 2',
      'pin input 2 of 2',
    ])
  })

  it('composes IME input only after composition ends', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <PinInputRoot>
        {[0, 1].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>
    ))
    await flush()
    const inputs = visibleInputs(host)
    inputs[0].focus()

    inputs[0].dispatchEvent(
      new CompositionEvent('compositionstart', { bubbles: true }),
    )
    await flush()
    inputs[0].dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        data: 'a',
        isComposing: true,
      } as any),
    )
    await flush()
    expect(inputs[0].value).toBe('')
    expect(document.activeElement).toBe(inputs[0])

    inputs[0].value = 'a'
    inputs[0].dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true, data: 'a' }),
    )
    await flush()
    await flush()
    expect(inputs[0].value).toBe('a')
    expect(document.activeElement).toBe(inputs[1])
  })
})

describe('PinInput SSR', () => {
  it('renders text inputs and the hidden form input on the server', () => {
    const html = renderToString(
      <PinInputRoot name="pin" otp>
        {[0, 1, 2].map((index) => (
          <PinInputInput key={index} index={index} />
        ))}
      </PinInputRoot>,
    )
    expect(html).toContain('data-reka-pin-input')
    expect(html).toContain('autocomplete="one-time-code"')
    expect(html).toContain('inputmode="text"')
    expect(html).toContain('aria-label="pin input"')
    expect(html).toContain('name="pin"')
    expect(html).toContain('aria-hidden="true"')
    expect(html).not.toContain('data-complete')
  })

  it('renders numeric and masked inputs on the server', () => {
    const html = renderToString(
      <PinInputRoot name="pin" type="number" mask dir="rtl">
        <PinInputInput index={0} />
      </PinInputRoot>,
    )
    expect(html).toContain('type="password"')
    expect(html).toContain('inputmode="numeric"')
    expect(html).toContain('pattern="[0-9]*"')
    expect(html).toContain('dir="rtl"')
    expect(html).toContain('name="pin"')
  })
})
