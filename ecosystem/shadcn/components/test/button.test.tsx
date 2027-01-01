import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref } from 'actview'
import { Button } from '@actview/shadcn/button'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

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
})
