import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import { Button } from '@actview/shadcn/button'
import { cleanupMounted, flush, mountView } from './render'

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

describe('Button', () => {
  it('renders semantic attributes, variant, size and merged classes', () => {
    const { host } = mountView(() => (
      <Button variant="outline" size="sm" class="custom-button">
        保存
      </Button>
    ))

    const button = host.querySelector('button')!
    expect(button.textContent).toBe('保存')
    expect(button.getAttribute('type')).toBeNull()
    expect(button.getAttribute('data-slot')).toBe('button')
    expect(button.getAttribute('data-variant')).toBe('outline')
    expect(button.getAttribute('data-size')).toBe('sm')
    expect(button.className).toBe('sd-button custom-button')
  })

  it('forwards native attributes and click handlers', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { host } = mountView(() => (
      <Button
        type="submit"
        aria-label="提交表单"
        disabled
        class={['first', { second: true, hidden: false }]}
        onClick={onClick}
      >
        提交
      </Button>
    ))

    const button = host.querySelector('button')!
    expect(button.getAttribute('type')).toBe('submit')
    expect(button.getAttribute('aria-label')).toBe('提交表单')
    expect(button.disabled).toBe(true)
    expect(button.className).toBe('sd-button first second')

    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('updates destructured props after mount instead of keeping snapshots', async () => {
    const user = userEvent.setup()
    const variant = ref<'outline' | 'ghost'>('outline')
    const size = ref<'sm' | 'lg'>('sm')
    const className = ref('first')
    const label = ref('保存')
    const disabled = ref(false)
    const handler = ref<'first' | 'second'>('first')
    const onFirst = vi.fn()
    const onSecond = vi.fn()

    const { host } = mountView(() => (
      <Button
        variant={variant.value}
        size={size.value}
        class={className.value}
        disabled={disabled.value}
        title={label.value}
        onClick={handler.value === 'first' ? onFirst : onSecond}
      >
        {label.value}
      </Button>
    ))

    let button = host.querySelector('button')!
    expect(button.getAttribute('data-variant')).toBe('outline')
    expect(button.getAttribute('data-size')).toBe('sm')
    expect(button.className).toBe('sd-button first')
    expect(button.textContent).toBe('保存')
    expect(button.title).toBe('保存')
    expect(button.disabled).toBe(false)
    await user.click(button)
    expect(onFirst).toHaveBeenCalledTimes(1)

    variant.value = 'ghost'
    size.value = 'lg'
    className.value = 'second'
    label.value = '发布'
    disabled.value = true
    handler.value = 'second'
    await flush()

    button = host.querySelector('button')!
    expect(button.getAttribute('data-variant')).toBe('ghost')
    expect(button.getAttribute('data-size')).toBe('lg')
    expect(button.className).toBe('sd-button second')
    expect(button.textContent).toBe('发布')
    expect(button.title).toBe('发布')
    expect(button.disabled).toBe(true)
    await user.click(button)
    expect(onSecond).not.toHaveBeenCalled()

    disabled.value = false
    await flush()
    button = host.querySelector('button')!
    expect(button.disabled).toBe(false)
    await user.click(button)
    expect(onFirst).toHaveBeenCalledTimes(1)
    expect(onSecond).toHaveBeenCalledTimes(1)
  })

  it('supports asChild with native and custom children and as polymorphism', async () => {
    const user = userEvent.setup()
    const buttonClick = vi.fn()
    const linkClick = vi.fn()
    const { host } = mountView(() => (
      <div>
        <Button
          asChild
          variant="outline"
          size="sm"
          class="from-button"
          onClick={buttonClick}
        >
          <a
            href="/docs"
            data-testid="button-link"
            class="from-child"
            onClick={linkClick}
          >
            文档
          </a>
        </Button>
        <Button
          as="a"
          href="/settings"
          data-testid="button-as-link"
          class="from-as"
        >
          设置
        </Button>
        <Button asChild>
          <CustomButton data-testid="button-custom">自定义</CustomButton>
        </Button>
      </div>
    ))

    const link = host.querySelector<HTMLAnchorElement>(
      '[data-testid="button-link"]',
    )!
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/docs')
    expect(link.getAttribute('data-slot')).toBe('button')
    expect(link.getAttribute('data-variant')).toBe('outline')
    expect(link.getAttribute('data-size')).toBe('sm')
    expect(link.getAttribute('type')).toBeNull()
    expect(link.classList.contains('sd-button')).toBe(true)
    expect(link.classList.contains('from-button')).toBe(true)
    expect(link.classList.contains('from-child')).toBe(true)

    await user.click(link)
    expect(buttonClick).toHaveBeenCalledTimes(1)
    expect(linkClick).toHaveBeenCalledTimes(1)

    const asLink = host.querySelector<HTMLAnchorElement>(
      '[data-testid="button-as-link"]',
    )!
    expect(asLink.tagName).toBe('A')
    expect(asLink.getAttribute('href')).toBe('/settings')
    expect(asLink.getAttribute('data-slot')).toBe('button')
    expect(asLink.classList.contains('sd-button')).toBe(true)
    expect(asLink.classList.contains('from-as')).toBe(true)

    const custom = host.querySelector<HTMLButtonElement>(
      '[data-testid="button-custom"]',
    )!
    expect(custom.tagName).toBe('BUTTON')
    expect(custom.getAttribute('data-slot')).toBe('button')
    expect(custom.getAttribute('data-variant')).toBe('default')
    expect(custom.classList.contains('sd-button')).toBe(true)
    expect(custom.classList.contains('custom-button')).toBe(true)
  })
})
