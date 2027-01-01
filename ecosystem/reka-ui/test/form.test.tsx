import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import { renderToString } from 'actview'
import { FieldControl, FieldError, FieldLabel, FieldRoot } from '@actview/reka-ui/field'
import { FormRoot } from '@actview/reka-ui/form'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function submitEvent(form: HTMLFormElement) {
  const event = new Event('submit', { bubbles: true, cancelable: true })
  form.dispatchEvent(event)
  return event
}

describe('FormRoot', () => {
  it('renders a novalidate form and blocks invalid submissions while focusing the first invalid control', async () => {
    const onSubmit = vi.fn()
    const { host } = mountView(() => (
      <FormRoot onSubmit={onSubmit}>
        <FieldRoot name="email" required>
          <FieldLabel>Email</FieldLabel>
          <FieldControl type="email" />
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    const form = host.querySelector<HTMLFormElement>('form')!
    expect(form.hasAttribute('novalidate')).toBe(true)

    const invalidEvent = submitEvent(form)
    await flush()
    expect(invalidEvent.defaultPrevented).toBe(true)
    expect(onSubmit).not.toHaveBeenCalled()
    const input = host.querySelector<HTMLInputElement>('input')!
    expect(document.activeElement).toBe(input)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(form.firstElementChild!.getAttribute('data-invalid')).toBe('')

    const user = userEvent.setup()
    await user.type(input, 'jane@example.com')
    await flush()
    const validEvent = submitEvent(form)
    await flush()
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith(validEvent)
    expect(validEvent.defaultPrevented).toBe(false)
  })

  it('prevents native submission and reports named field values through onFormSubmit', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const onFormSubmit = vi.fn()
    const { host } = mountView(() => (
      <FormRoot onSubmit={onSubmit} onFormSubmit={onFormSubmit}>
        <FieldRoot name="email">
          <FieldControl />
        </FieldRoot>
        <FieldRoot name="username">
          <FieldControl />
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    const [email, username] = Array.from(
      host.querySelectorAll<HTMLInputElement>('input'),
    )
    await user.type(email, 'jane@example.com')
    await user.type(username, 'jane')
    await flush()

    const form = host.querySelector<HTMLFormElement>('form')!
    const event = submitEvent(form)
    await flush()
    expect(event.defaultPrevented).toBe(true)
    expect(onSubmit).toHaveBeenCalledWith(event)
    expect(onFormSubmit).toHaveBeenCalledTimes(1)
    expect(onFormSubmit).toHaveBeenCalledWith(
      { email: 'jane@example.com', username: 'jane' },
      event,
    )
  })

  it('skips disabled fields when validating and focusing', async () => {
    const onSubmit = vi.fn()
    const { host } = mountView(() => (
      <FormRoot onSubmit={onSubmit}>
        <FieldRoot name="email" required disabled>
          <FieldControl />
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    const form = host.querySelector<HTMLFormElement>('form')!
    const event = submitEvent(form)
    await flush()
    expect(event.defaultPrevented).toBe(false)
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(host.firstElementChild!.hasAttribute('data-invalid')).toBe(false)
  })

  it('revalidates on change after a failed submit in onSubmit mode', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FormRoot>
        <FieldRoot name="email" required>
          <FieldControl type="email" />
          <FieldError match="valueMissing" data-testid="error">
            Email is required
          </FieldError>
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    const form = host.querySelector<HTMLFormElement>('form')!
    const input = host.querySelector<HTMLInputElement>('input')!

    submitEvent(form)
    await flush()
    expect(host.querySelector('[data-testid="error"]')).toBeTruthy()

    await user.type(input, 'jane@example.com')
    await flush()
    expect(input.validity.valueMissing).toBe(false)
    expect(host.querySelector('[data-testid="error"]')).toBeNull()
  })

  it('inherits validationMode from the form', async () => {
    const user = userEvent.setup()
    const validate = vi.fn((value: unknown) =>
      value === 'bad' ? 'Bad value' : null,
    )
    const { host } = mountView(() => (
      <FormRoot validationMode="onChange">
        <FieldRoot name="code" validate={validate}>
          <FieldControl />
          <FieldError data-testid="error">
            {({ errors }) => errors[0] ?? ''}
          </FieldError>
        </FieldRoot>
      </FormRoot>
    ))
    const input = host.querySelector<HTMLInputElement>('input')!
    await user.type(input, 'bad')
    await flush()
    expect(host.querySelector('[data-testid="error"]')?.textContent).toBe(
      'Bad value',
    )
  })

  it('shows server errors for the matching field, clears them on edit and re-shows them for a new errors object', async () => {
    const user = userEvent.setup()
    const errors = ref<Record<string, string | string[]>>({ email: 'Taken' })
    const { host } = mountView(() => (
      <FormRoot errors={errors.value}>
        <FieldRoot name="email">
          <FieldControl type="email" />
          <FieldError data-testid="error">
            {({ errors: messages }) => messages[0] ?? ''}
          </FieldError>
        </FieldRoot>
        <FieldRoot name="other">
          <FieldControl />
          <FieldError data-testid="other-error">
            {({ errors: messages }) => messages[0] ?? 'none'}
          </FieldError>
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    expect(host.querySelector('[data-testid="error"]')?.textContent).toBe(
      'Taken',
    )
    expect(host.querySelector('[data-testid="other-error"]')).toBeNull()
    expect(host.querySelector('[data-invalid]')).toBeTruthy()

    const email = host.querySelector<HTMLInputElement>('input')!
    await user.type(email, 'new-email@example.com')
    await flush()
    expect(host.querySelector('[data-testid="error"]')).toBeNull()

    errors.value = { email: 'Taken' }
    await flush()
    expect(host.querySelector('[data-testid="error"]')?.textContent).toBe(
      'Taken',
    )
  })

  it('renders several server error messages as a list', async () => {
    const { host } = mountView(() => (
      <FormRoot errors={{ email: ['Taken', 'Invalid domain'] }}>
        <FieldRoot name="email" required>
          <FieldControl />
          <FieldError data-testid="error" />
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    const items = Array.from(
      host.querySelectorAll('[data-testid="error"] li'),
    )
    expect(items.map((item) => item.textContent)).toEqual([
      'Taken',
      'Invalid domain',
    ])
  })

  it('focuses a field invalidated by server errors arriving after a valid submit', async () => {
    const onSubmit = vi.fn()
    const errors = ref<Record<string, string | string[]>>({})
    const { host } = mountView(() => (
      <FormRoot errors={errors.value} onSubmit={onSubmit}>
        <FieldRoot name="email" required>
          <FieldControl type="email" />
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    const user = userEvent.setup()
    const input = host.querySelector<HTMLInputElement>('input')!
    await user.type(input, 'jane@example.com')
    await flush()
    input.blur()
    document.body.focus()

    const form = host.querySelector<HTMLFormElement>('form')!
    const event = submitEvent(form)
    await flush()
    expect(event.defaultPrevented).toBe(false)
    expect(onSubmit).toHaveBeenCalledTimes(1)

    errors.value = { email: 'Taken on the server' }
    await flush()
    expect(document.activeElement).toBe(input)
    expect(host.querySelector('[data-invalid]')).toBeTruthy()
  })

  it('resets field state and calls onReset', async () => {
    const user = userEvent.setup()
    const onReset = vi.fn()
    const { host } = mountView(() => (
      <FormRoot onReset={onReset}>
        <FieldRoot name="email" required>
          <FieldControl type="email" />
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>('input')!
    const form = host.querySelector<HTMLFormElement>('form')!
    const field = form.firstElementChild as HTMLElement

    await user.type(input, 'jane@example.com')
    await user.tab()
    await flush()
    expect(field.getAttribute('data-dirty')).toBe('')
    expect(field.getAttribute('data-touched')).toBe('')

    const resetEvent = new Event('reset', { bubbles: true, cancelable: true })
    form.dispatchEvent(resetEvent)
    await flush()
    expect(onReset).toHaveBeenCalledWith(resetEvent)
    expect(field.hasAttribute('data-dirty')).toBe(false)
    expect(field.hasAttribute('data-touched')).toBe(false)
    expect(field.hasAttribute('data-valid')).toBe(false)
  })

  it('exposes validate() through a ref, optionally for one field name', async () => {
    const formRef = ref<any>(null)
    const { host } = mountView(() => (
      <FormRoot ref={formRef}>
        <FieldRoot name="email" required>
          <FieldControl type="email" />
        </FieldRoot>
        <FieldRoot name="username" required>
          <FieldControl />
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    expect(formRef.value.validate()).toBe(false)
    await flush()
    const fields = Array.from(host.querySelectorAll<HTMLElement>('input'))
    for (const input of fields) {
      expect(input.getAttribute('aria-invalid')).toBe('true')
    }

    expect(formRef.value.validate('missing-name')).toBe(true)

    const user = userEvent.setup()
    await user.type(fields[0], 'jane@example.com')
    await flush()
    expect(formRef.value.validate('email')).toBe(true)
  })

  it('resets validation when a disabled field is enabled again and submits', async () => {
    const onSubmit = vi.fn()
    const disabled = ref(true)
    const { host } = mountView(() => (
      <FormRoot onSubmit={onSubmit}>
        <FieldRoot name="email" required disabled={disabled.value}>
          <FieldControl type="email" />
        </FieldRoot>
      </FormRoot>
    ))
    await flush()
    const form = host.querySelector<HTMLFormElement>('form')!
    expect(submitEvent(form).defaultPrevented).toBe(false)
    expect(onSubmit).toHaveBeenCalledTimes(1)

    disabled.value = false
    await flush()
    const event = submitEvent(form)
    await flush()
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(host.querySelector('input'))
  })
})

describe('Form SSR', () => {
  it('renders the form, fields and server errors on the server', () => {
    const html = renderToString(
      <FormRoot errors={{ email: 'Taken' }} validationMode="onBlur">
        <FieldRoot name="email" required>
          <FieldLabel>Email</FieldLabel>
          <FieldControl type="email" />
          <FieldError>{({ errors }) => errors[0] ?? ''}</FieldError>
        </FieldRoot>
      </FormRoot>,
    )
    expect(html).toContain('<form')
    expect(html).toContain('novalidate')
    expect(html).toContain('name="email"')
    expect(html).toContain('Taken')
    expect(html).toContain('Email')
    expect(html).toContain('aria-invalid="true"')
  })
})
