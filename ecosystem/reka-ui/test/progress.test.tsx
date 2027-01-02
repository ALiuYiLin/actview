import { afterEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'actview'
import { ProgressIndicator, ProgressRoot } from '@actview/reka-ui/progress'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
  vi.restoreAllMocks()
})

describe('Progress', () => {
  it('renders indeterminate and numeric progress with indicator state', async () => {
    const { host } = mountView(() => {
      function App() {
        const value = ref<number | null | undefined>(40)
        return (
          <div>
            <button
              data-testid="set"
              onClick={() => {
                value.value =
                  value.value === 40 ? 100 : value.value === 100 ? null : 40
              }}
            >
              set
            </button>
            <ProgressRoot data-testid="root" modelValue={value.value} max={100}>
              <ProgressIndicator data-testid="indicator" />
            </ProgressRoot>
          </div>
        )
      }
      return <App />
    })
    const root = host.querySelector<HTMLElement>('[data-testid="root"]')!
    const indicator = host.querySelector<HTMLElement>(
      '[data-testid="indicator"]',
    )!
    const set = host.querySelector<HTMLElement>('[data-testid="set"]')!

    expect(root.getAttribute('role')).toBe('progressbar')
    expect(root.getAttribute('aria-valuemin')).toBe('0')
    expect(root.getAttribute('aria-valuemax')).toBe('100')
    expect(root.getAttribute('aria-valuenow')).toBe('40')
    expect(root.getAttribute('aria-label')).toBe('40%')
    expect(root.getAttribute('data-state')).toBe('loading')
    expect(root.getAttribute('data-value')).toBe('40')
    expect(root.getAttribute('data-max')).toBe('100')
    expect(indicator.getAttribute('data-state')).toBe('loading')
    expect(indicator.getAttribute('data-value')).toBe('40')

    set.click()
    await flush()
    expect(root.getAttribute('data-state')).toBe('complete')
    expect(root.getAttribute('aria-valuenow')).toBe('100')
    expect(indicator.getAttribute('data-state')).toBe('complete')

    set.click()
    await flush()
    expect(root.getAttribute('data-state')).toBe('indeterminate')
    expect(root.getAttribute('aria-valuenow')).toBeNull()
    expect(root.hasAttribute('data-value')).toBe(false)
    expect(root.hasAttribute('aria-label')).toBe(false)
    expect(indicator.getAttribute('data-state')).toBe('indeterminate')
  })

  it('supports custom max, value label and value text', () => {
    const { host } = mountView(() => (
      <ProgressRoot
        modelValue={50}
        max={200}
        getValueLabel={(value, max) => `${value} of ${max}`}
        getValueText={(value) => `step ${value}`}
      />
    ))
    const root = host.querySelector<HTMLElement>('[role="progressbar"]')!
    expect(root.getAttribute('aria-valuemax')).toBe('200')
    expect(root.getAttribute('aria-valuenow')).toBe('50')
    expect(root.getAttribute('aria-label')).toBe('50 of 200')
    expect(root.getAttribute('aria-valuetext')).toBe('step 50')
    expect(root.getAttribute('data-state')).toBe('loading')
  })

  it('passes the validated value to function children', () => {
    const { host } = mountView(() => (
      <ProgressRoot modelValue={25}>
        {({ modelValue }) => (
          <span data-testid="value">{String(modelValue)}</span>
        )}
      </ProgressRoot>
    ))
    expect(host.querySelector('[data-testid="value"]')?.textContent).toBe('25')
  })

  it('normalizes invalid max/value and reports the correction', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onValue = vi.fn()
    const onMax = vi.fn()
    const { host } = mountView(() => (
      <ProgressRoot
        modelValue={150}
        max={100}
        onUpdateModelValue={onValue}
        onUpdateMax={onMax}
      />
    ))
    await flush()
    let root = host.querySelector<HTMLElement>('[role="progressbar"]')!
    expect(error).toHaveBeenCalled()
    expect(onValue).toHaveBeenCalledWith(null)
    expect(root.getAttribute('data-state')).toBe('indeterminate')
    expect(root.hasAttribute('aria-valuenow')).toBe(false)
    expect(onMax).not.toHaveBeenCalled()

    cleanupMounted()
    error.mockClear()
    onValue.mockClear()
    onMax.mockClear()
    const second = mountView(() => (
      <ProgressRoot
        modelValue={50}
        max={-1}
        onUpdateModelValue={onValue}
        onUpdateMax={onMax}
      />
    ))
    await flush()
    root = second.host.querySelector<HTMLElement>('[role="progressbar"]')!
    expect(onMax).toHaveBeenCalledWith(100)
    expect(root.getAttribute('aria-valuemax')).toBe('100')
    expect(root.getAttribute('aria-valuenow')).toBe('50')
  })
})
