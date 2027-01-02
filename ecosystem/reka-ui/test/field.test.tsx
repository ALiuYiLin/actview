import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import { renderToString } from 'actview'
import {
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
  FieldValidity,
} from '@actview/reka-ui/field'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

describe('FieldRoot and parts', () => {
  it('associates label, description and control ids and merges describedby', async () => {
    const { host } = mountView(() => (
      <FieldRoot name="email" required>
        <FieldLabel>Email</FieldLabel>
        <FieldControl type="email" aria-describedby="external-hint" />
        <FieldDescription>We never share it.</FieldDescription>
      </FieldRoot>
    ))
    await flush()

    const label = host.querySelector<HTMLLabelElement>('label')!
    const input = host.querySelector<HTMLInputElement>('input')!
    const description = host.querySelector<HTMLParagraphElement>('p')!

    expect(label.getAttribute('for')).toBe(input.id)
    expect(label.id).toBeTruthy()
    expect(input.getAttribute('aria-labelledby')).toBe(label.id)
    expect(input.getAttribute('aria-describedby')).toContain('external-hint')
    expect(input.getAttribute('aria-describedby')).toContain(description.id)
    expect(input.getAttribute('name')).toBe('email')
    expect(input.hasAttribute('required')).toBe(true)
    expect(description.id).toBeTruthy()
    expect(host.firstElementChild!.getAttribute('data-filled')).toBeNull()
  })

  it('stops describing the control when a description unmounts', async () => {
    const show = ref(true)
    const { host } = mountView(() => (
      <FieldRoot name="email">
        <FieldControl />
        {show.value ? <FieldDescription>Help</FieldDescription> : null}
      </FieldRoot>
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>('input')!
    expect(input.getAttribute('aria-describedby')).toBeTruthy()

    show.value = false
    await flush()
    expect(input.getAttribute('aria-describedby')).toBeNull()
  })

  it('binds the field name over the control name, and disabled/required from either', async () => {
    const { host } = mountView(() => (
      <FieldRoot name="field-name" required disabled>
        <FieldControl name="control-name" />
      </FieldRoot>
    ))
    const input = host.querySelector<HTMLInputElement>('input')!
    expect(input.getAttribute('name')).toBe('field-name')
    expect(input.hasAttribute('disabled')).toBe(true)
    expect(input.hasAttribute('required')).toBe(true)
    expect(input.getAttribute('aria-invalid')).toBeNull()
    expect(input.hasAttribute('data-invalid')).toBe(false)
  })

  it('exposes the invalid prop on the control and data attributes on every part', async () => {
    const { host } = mountView(() => (
      <FieldRoot invalid>
        <FieldLabel>Email</FieldLabel>
        <FieldControl />
        <FieldDescription>Help</FieldDescription>
        <FieldError>Error</FieldError>
      </FieldRoot>
    ))
    await flush()
    const field = host.firstElementChild as HTMLElement
    expect(field.getAttribute('data-invalid')).toBe('')
    expect(host.querySelector('label')!.getAttribute('data-invalid')).toBe('')
    expect(host.querySelector('input')!.getAttribute('data-invalid')).toBe('')
    expect(host.querySelector('input')!.getAttribute('aria-invalid')).toBe(
      'true',
    )
    expect(host.querySelector('p')!.getAttribute('data-invalid')).toBe('')
    const error = host.querySelector('[data-state="open"]')!
    expect(error.getAttribute('data-invalid')).toBe('')
    expect(
      host.querySelector('input')!.getAttribute('aria-describedby'),
    ).toContain(error.id)
  })
})

describe('Field validation', () => {
  it('shows a native constraint error on blur in onBlur mode and clears it once valid', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FieldRoot name="email" required validationMode="onBlur">
        <FieldLabel>Email</FieldLabel>
        <FieldControl type="email" />
        <FieldError match="valueMissing">Email is required</FieldError>
      </FieldRoot>
    ))
    const field = host.firstElementChild as HTMLElement
    const input = host.querySelector<HTMLInputElement>('input')!
    const error = () => host.querySelector('[data-state]')

    expect(error()).toBeNull()

    await user.type(input, 'j')
    await user.clear(input)
    await user.tab()
    await flush()
    expect(field.hasAttribute('data-invalid')).toBe(true)
    expect(error()?.textContent).toContain('Email is required')
    expect(input.validity.valueMissing).toBe(true)

    await user.type(input, 'jane@example.com')
    await user.tab()
    await flush()
    expect(field.hasAttribute('data-invalid')).toBe(false)
    expect(field.getAttribute('data-valid')).toBe('')
    expect(error()).toBeNull()
  })

  it('does not validate on blur in the default onSubmit mode', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FieldRoot name="email" required>
        <FieldControl type="email" />
        <FieldError match="valueMissing">Email is required</FieldError>
      </FieldRoot>
    ))
    const input = host.querySelector<HTMLInputElement>('input')!
    await user.type(input, 'j')
    await user.clear(input)
    await user.tab()
    await flush()
    expect(host.querySelector('[data-state]')).toBeNull()
  })

  it('runs a custom validate on change and reports through function children', async () => {
    const user = userEvent.setup()
    const validate = vi.fn((value: unknown) =>
      value === 'taken' ? 'Already taken' : null,
    )
    const { host } = mountView(() => (
      <FieldRoot validationMode="onChange" validate={validate}>
        {({ invalid, errors }) => (
          <>
            <FieldControl />
            <span data-testid="scope">
              {String(invalid)}:{errors[0] ?? 'none'}
            </span>
          </>
        )}
      </FieldRoot>
    ))
    const input = host.querySelector<HTMLInputElement>('input')!
    const scope = host.querySelector('[data-testid="scope"]')!

    await user.type(input, 'taken')
    await flush()
    expect(scope.textContent).toBe('true:Already taken')
    expect(validate).toHaveBeenLastCalledWith('taken', expect.anything())
    expect(host.firstElementChild!.getAttribute('data-invalid')).toBe('')

    await user.clear(input)
    await flush()
    expect(scope.textContent).toBe('false:none')
    expect(host.firstElementChild!.hasAttribute('data-invalid')).toBe(false)
  })

  it('supports async validate and discards a stale blur result after editing', async () => {
    const user = userEvent.setup()
    let finish!: (message: string) => void
    const pending = new Promise<string>((resolve) => {
      finish = resolve
    })
    const validate = vi.fn(() => pending)
    const { host } = mountView(() => (
      <FieldRoot validate={validate} validationMode="onBlur">
        <FieldControl />
        <FieldError data-testid="err" />
      </FieldRoot>
    ))
    const input = host.querySelector<HTMLInputElement>('input')!
    await user.type(input, 'taken')
    await user.tab()
    await flush()
    expect(validate).toHaveBeenCalledWith('taken', expect.anything())

    await user.type(input, 'x')
    finish('Already taken')
    await pending
    await flush()
    expect(host.querySelector('[data-testid="err"]')).toBeNull()
    expect(input.validationMessage).toBe('')
  })

  it('tracks focused, touched, filled and dirty state through the control', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FieldRoot>
        <FieldControl defaultValue="start" />
      </FieldRoot>
    ))
    const field = host.firstElementChild as HTMLElement
    const input = host.querySelector<HTMLInputElement>('input')!

    await user.click(input)
    await flush()
    expect(field.getAttribute('data-focused')).toBe('')
    expect(field.getAttribute('data-touched')).toBeNull()
    expect(field.getAttribute('data-filled')).toBe('')

    await user.type(input, 'x')
    await flush()
    expect(field.getAttribute('data-dirty')).toBe('')

    await user.clear(input)
    await user.type(input, 'start')
    await flush()
    expect(input.value).toBe('start')
    expect(field.getAttribute('data-dirty')).toBeNull()
    expect(field.getAttribute('data-filled')).toBe('')

    await user.clear(input)
    await flush()
    expect(field.getAttribute('data-filled')).toBeNull()

    await user.tab()
    await flush()
    expect(field.getAttribute('data-focused')).toBeNull()
    expect(field.getAttribute('data-touched')).toBe('')
  })

  it('supports controlled dirty/touched props', async () => {
    const dirty = ref(true)
    const touched = ref(false)
    const { host } = mountView(() => (
      <FieldRoot dirty={dirty.value} touched={touched.value}>
        <FieldControl />
      </FieldRoot>
    ))
    const field = host.firstElementChild as HTMLElement
    expect(field.getAttribute('data-dirty')).toBe('')
    expect(field.getAttribute('data-touched')).toBeNull()

    dirty.value = false
    touched.value = true
    await flush()
    expect(field.getAttribute('data-dirty')).toBeNull()
    expect(field.getAttribute('data-touched')).toBe('')
  })

  it('reports controlled modelValue changes as dirty only when they differ', async () => {
    const user = userEvent.setup()
    const value = ref('a')
    const changes = vi.fn()
    const { host } = mountView(() => (
      <FieldRoot validationMode="onChange">
        <FieldControl
          modelValue={value.value}
          onUpdateModelValue={(next) => {
            changes(next)
            value.value = next
          }}
        />
      </FieldRoot>
    ))
    const input = host.querySelector<HTMLInputElement>('input')!
    expect(input.value).toBe('a')
    input.focus()
    input.setSelectionRange(1, 1)
    await user.keyboard('b')
    await flush()
    expect(changes).toHaveBeenLastCalledWith('ab')
    expect(input.value).toBe('ab')
    expect(host.firstElementChild!.getAttribute('data-dirty')).toBe('')
  })

  it('initializes an uncontrolled select from defaultValue without making it controlled', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FieldRoot>
        <FieldControl as="select" defaultValue="b">
          <option value="a">A</option>
          <option value="b">B</option>
          <option value="c">C</option>
        </FieldControl>
      </FieldRoot>
    ))
    await flush()
    const select = host.querySelector<HTMLSelectElement>('select')!
    expect(select.value).toBe('b')
    expect(host.firstElementChild!.getAttribute('data-filled')).toBe('')

    await user.selectOptions(select, 'c')
    await flush()
    expect(select.value).toBe('c')
    expect(host.firstElementChild!.getAttribute('data-dirty')).toBe('')
  })

  it('exposes FieldValidity scope and validate() through a ref', async () => {
    const fieldRef = ref<any>(null)
    const { host } = mountView(() => (
      <FieldRoot ref={fieldRef} validate={() => 'Nope'}>
        <FieldControl value="hello" />
        <FieldValidity>
          {({ validity, error, value }) => (
            <span data-testid="out">
              {String(validity.valid)}|{String(validity.customError)}|{error}|
              {String(value)}
            </span>
          )}
        </FieldValidity>
      </FieldRoot>
    ))
    const out = host.querySelector('[data-testid="out"]')!
    expect(out.textContent).toBe('null|false||null')

    await flush()
    expect(fieldRef.value.validate()).toBe(false)
    await flush()
    expect(out.textContent).toBe('false|true|Nope|hello')
  })
})

describe('Field parts', () => {
  it('renders errors as a list when validate returns several messages', async () => {
    const fieldRef = ref<any>(null)
    const { host } = mountView(() => (
      <FieldRoot ref={fieldRef} validate={() => ['First', 'Second']}>
        <FieldControl />
        <FieldError data-testid="err" />
      </FieldRoot>
    ))
    await flush()
    fieldRef.value.validate()
    await flush()
    const items = Array.from(host.querySelectorAll('[data-testid="err"] li'))
    expect(items.map((item) => item.textContent)).toEqual(['First', 'Second'])
  })

  it('always renders match=true but hides default errors when disabled', async () => {
    const disabled = ref(false)
    const { host } = mountView(() => (
      <FieldRoot disabled={disabled.value} invalid>
        <FieldControl />
        <FieldError data-testid="always" match>
          Always
        </FieldError>
        <FieldError data-testid="default">Default</FieldError>
      </FieldRoot>
    ))
    expect(host.querySelector('[data-testid="always"]')).toBeTruthy()
    expect(host.querySelector('[data-testid="default"]')).toBeTruthy()

    disabled.value = true
    await flush()
    expect(host.querySelector('[data-testid="always"]')).toBeTruthy()
    expect(host.querySelector('[data-testid="default"]')).toBeNull()
  })

  it('labels the control through aria-labelledby only while the label is mounted', async () => {
    const show = ref(true)
    const { host } = mountView(() => (
      <FieldRoot>
        {show.value ? <FieldLabel>Email</FieldLabel> : null}
        <FieldControl />
      </FieldRoot>
    ))
    await flush()
    const label = host.querySelector('label')!
    const input = host.querySelector('input')!
    expect(label.id).toBeTruthy()
    expect(input.getAttribute('aria-labelledby')).toBe(label.id)

    show.value = false
    await flush()
    expect(input.getAttribute('aria-labelledby')).toBeNull()
  })

  it('drops for and focuses the control on click with nativeLabel=false', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <FieldRoot>
        <FieldLabel as="div" nativeLabel={false} data-testid="label">
          Email
        </FieldLabel>
        <FieldControl />
      </FieldRoot>
    ))
    await flush()
    const label = host.querySelector<HTMLDivElement>('[data-testid="label"]')!
    const input = host.querySelector<HTMLInputElement>('input')!
    expect(label.getAttribute('for')).toBeNull()
    expect(input.getAttribute('aria-labelledby')).toBe(label.id)

    await user.click(label)
    expect(document.activeElement).toBe(input)
  })

  it('points the label at a FieldControl with its own id', async () => {
    const { host } = mountView(() => (
      <FieldRoot>
        <FieldLabel>Email</FieldLabel>
        <FieldControl id="custom-control" />
      </FieldRoot>
    ))
    await flush()
    expect(host.querySelector('label')!.getAttribute('for')).toBe(
      'custom-control',
    )
    expect(host.querySelector('input')!.id).toBe('custom-control')
  })

  it('supports asChild on FieldControl and merges generated attributes', async () => {
    const { host } = mountView(() => (
      <FieldRoot name="email" invalid required>
        <FieldLabel>Email</FieldLabel>
        <FieldControl asChild>
          <input data-testid="custom" class="child-class" />
        </FieldControl>
      </FieldRoot>
    ))
    await flush()
    const input = host.querySelector<HTMLInputElement>(
      '[data-testid="custom"]',
    )!
    expect(input.classList.contains('child-class')).toBe(true)
    expect(input.getAttribute('name')).toBe('email')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.hasAttribute('required')).toBe(true)
    expect(host.querySelector('label')!.getAttribute('for')).toBe(input.id)
    expect(input.getAttribute('aria-labelledby')).toBe(
      host.querySelector('label')!.id,
    )
  })
})

describe('Field SSR', () => {
  it('renders label, control, description and error markup on the server', () => {
    const html = renderToString(
      <FieldRoot name="email" required invalid>
        <FieldLabel>Email</FieldLabel>
        <FieldControl type="email" />
        <FieldDescription>Help text</FieldDescription>
        <FieldError>Invalid email</FieldError>
      </FieldRoot>,
    )
    expect(html).toContain('name="email"')
    expect(html).toContain('required')
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('Help text')
    expect(html).toContain('Invalid email')
    expect(html).toMatch(/<label[^>]*for="([^"]+)"/)
    expect(html).toMatch(/<input[^>]*id="([^"]+)"/)
    const forId = html.match(/<label[^>]*for="([^"]+)"/)?.[1]
    const inputId = html.match(/<input[^>]*id="([^"]+)"/)?.[1]
    expect(forId).toBe(inputId)
  })

  it('renders form state data attributes without browser-only registration', () => {
    const html = renderToString(
      <FieldRoot invalid>
        <FieldControl />
      </FieldRoot>,
    )
    expect(html).toContain('data-invalid')
    expect(html).toContain('<input')
  })
})
