import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import { AspectRatio } from '@actview/reka-ui/aspect-ratio'
import { Label } from '@actview/reka-ui/label'
import { Separator } from '@actview/reka-ui/separator'
import {
  VisuallyHidden,
  VisuallyHiddenInput,
} from '@actview/reka-ui/visually-hidden'
import { Primitive } from '../src/internal/primitive'
import { cleanupMounted, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function CustomButton(props: any) {
  const { class: className, children, ...rest } = props
  return (
    <button {...rest} class={['custom-button', className]}>
      {children}
    </button>
  )
}

describe('Primitive asChild custom components', () => {
  it('merges attrs, handlers, classes and refs into a custom component', async () => {
    const user = userEvent.setup()
    const primitiveClick = vi.fn()
    const childClick = vi.fn()
    const elementRef = ref<HTMLElement | null>(null)
    const childRef = ref<any>(null)
    const { host } = mountView(() => (
      <Primitive
        asChild
        elementRef={elementRef}
        class="from-primitive"
        data-testid="custom-button"
        aria-expanded="true"
        onClick={primitiveClick}
      >
        <CustomButton ref={childRef} class="from-child" onClick={childClick}>
          Go
        </CustomButton>
      </Primitive>
    ))

    const button = host.querySelector<HTMLButtonElement>(
      '[data-testid="custom-button"]',
    )!
    expect(button).not.toBeNull()
    expect(button.tagName).toBe('BUTTON')
    expect(button.textContent).toBe('Go')
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.classList.contains('from-primitive')).toBe(true)
    expect(button.classList.contains('from-child')).toBe(true)
    expect(button.classList.contains('custom-button')).toBe(true)
    expect(elementRef.value).toBe(button)
    expect(childRef.value).toBeTruthy()
    expect(childRef.value.subTree?.el).toBe(button)

    await user.click(button)
    expect(primitiveClick).toHaveBeenCalledTimes(1)
    expect(childClick).toHaveBeenCalledTimes(1)
  })
})

describe('Separator, Label and AspectRatio', () => {
  it('renders semantic, vertical and decorative Separator states', () => {
    const { host } = mountView(() => (
      <div>
        <Separator data-testid="horizontal" />
        <Separator data-testid="vertical" orientation="vertical" />
        <Separator data-testid="decorative" decorative />
        <Separator asChild>
          <hr data-testid="as-child" class="child-class" />
        </Separator>
      </div>
    ))
    const horizontal = host.querySelector<HTMLElement>(
      '[data-testid="horizontal"]',
    )!
    const vertical = host.querySelector<HTMLElement>(
      '[data-testid="vertical"]',
    )!
    const decorative = host.querySelector<HTMLElement>(
      '[data-testid="decorative"]',
    )!
    const asChild = host.querySelector<HTMLElement>('[data-testid="as-child"]')!

    expect(horizontal.getAttribute('role')).toBe('separator')
    expect(horizontal.getAttribute('data-orientation')).toBe('horizontal')
    expect(horizontal.getAttribute('aria-orientation')).toBeNull()
    expect(vertical.getAttribute('aria-orientation')).toBe('vertical')
    expect(decorative.getAttribute('role')).toBe('none')
    expect(decorative.getAttribute('aria-orientation')).toBeNull()
    expect(asChild.getAttribute('role')).toBe('separator')
    expect(asChild.classList.contains('child-class')).toBe(true)
  })

  it('associates Label with its control and supports for', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <div>
        <Label for="rv-email">Email</Label>
        <input id="rv-email" />
      </div>
    ))
    const label = host.querySelector('label')!
    const input = host.querySelector('input')!
    expect(label.getAttribute('for')).toBe('rv-email')
    expect(label.textContent).toBe('Email')
    await user.click(label)
    expect(document.activeElement).toBe(input)
  })

  it('renders AspectRatio wrapper padding and absolute inner content', () => {
    const { host } = mountView(() => (
      <AspectRatio ratio={16 / 9} asChild>
        <div data-testid="ratio-content" class="child" />
      </AspectRatio>
    ))
    const wrapper = host.querySelector<HTMLElement>(
      '[data-reka-aspect-ratio-wrapper]',
    )!
    const content = host.querySelector<HTMLElement>(
      '[data-testid="ratio-content"]',
    )!
    expect(wrapper.style.paddingBottom).toBe('56.25%')
    expect(content.style.position).toBe('absolute')
    expect(content.classList.contains('child')).toBe(true)
  })

  it('passes the computed percentage to AspectRatio function children', () => {
    const { host } = mountView(() => (
      <AspectRatio ratio={2}>
        {({ aspect }) => <span data-testid="aspect">{aspect}</span>}
      </AspectRatio>
    ))
    expect(host.querySelector('[data-testid="aspect"]')?.textContent).toBe('50')
  })
})

describe('VisuallyHidden', () => {
  it('hides visually while keeping content in the accessibility tree', () => {
    const { host } = mountView(() => (
      <VisuallyHidden data-testid="hidden">Hidden label</VisuallyHidden>
    ))
    const hidden = host.querySelector<HTMLElement>('[data-testid="hidden"]')!
    expect(hidden.tagName).toBe('SPAN')
    expect(hidden.textContent).toBe('Hidden label')
    expect(hidden.style.position).toBe('absolute')
    expect(hidden.style.width).toBe('1px')
    expect(hidden.getAttribute('aria-hidden')).toBeNull()
    expect(hidden.hasAttribute('data-hidden')).toBe(false)
    expect(hidden.hasAttribute('tabindex')).toBe(false)
  })

  it('fully hides input twins from AT and the tab order', () => {
    const { host } = mountView(() => (
      <VisuallyHiddenInput
        data-testid="input"
        type="checkbox"
        name="terms"
        value="yes"
        checked={true}
      />
    ))
    const input = host.querySelector<HTMLInputElement>('[data-testid="input"]')!
    expect(input.getAttribute('type')).toBe('checkbox')
    expect(input.getAttribute('aria-hidden')).toBe('true')
    expect(input.getAttribute('aria-label')).toBe('terms')
    expect(input.getAttribute('tabindex')).toBe('-1')
    expect(input.hasAttribute('data-hidden')).toBe(true)
    expect(input.style.position).toBe('absolute')
    expect(input.checked).toBe(true)
    expect(input.value).toBe('yes')
  })
})
