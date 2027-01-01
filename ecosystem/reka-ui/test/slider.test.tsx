import { afterEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref, renderToString } from 'actview'
import {
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from '@actview/reka-ui/slider'
import { cleanupMounted, flush, mountView } from './render'

afterEach(() => {
  cleanupMounted()
  vi.restoreAllMocks()
})

function mockRect(
  element: HTMLElement,
  left = 0,
  top = 0,
  width = 100,
  height = 10,
): void {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect)
}

function pointerEvent(
  type: string,
  init: Partial<PointerEventInit>,
): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    pointerType: 'mouse',
    button: 0,
    ...init,
  })
}

describe('Slider', () => {
  it('renders a single-thumb slider with ARIA, range geometry and hidden form input', () => {
    const { host } = mountView(() => (
      <SliderRoot defaultValue={[40]} min={0} max={100} step={5} name="volume">
        <SliderTrack data-testid="track">
          <SliderRange data-testid="range" />
          <SliderThumb aria-label="Volume" />
        </SliderTrack>
      </SliderRoot>
    ))

    const root = host.querySelector<HTMLElement>('[data-slider-impl]')!
    const track = host.querySelector<HTMLElement>('[data-testid="track"]')!
    const range = host.querySelector<HTMLElement>('[data-testid="range"]')!
    const thumb = host.querySelector<HTMLElement>('[role="slider"]')!
    const input = host.querySelector<HTMLInputElement>('input[type="number"]')!

    expect(root.getAttribute('data-slider-impl')).toBe('')
    expect(root.getAttribute('data-orientation')).toBe('horizontal')
    expect(root.getAttribute('dir')).toBe('ltr')
    expect(root.hasAttribute('data-disabled')).toBe(false)
    expect(track.tagName).toBe('SPAN')
    expect(track.getAttribute('data-orientation')).toBe('horizontal')

    expect(thumb.getAttribute('role')).toBe('slider')
    expect(thumb.getAttribute('tabindex')).toBe('0')
    expect(thumb.getAttribute('aria-label')).toBe('Volume')
    expect(thumb.getAttribute('aria-valuemin')).toBe('0')
    expect(thumb.getAttribute('aria-valuemax')).toBe('100')
    expect(thumb.getAttribute('aria-valuenow')).toBe('40')
    expect(thumb.getAttribute('aria-valuetext')).toBe('40')
    expect(thumb.getAttribute('aria-orientation')).toBe('horizontal')
    expect(thumb.hasAttribute('aria-disabled')).toBe(false)
    expect(thumb.hasAttribute('data-disabled')).toBe(false)
    expect(thumb.getAttribute('data-orientation')).toBe('horizontal')

    expect(range.style.left).toBe('0%')
    expect(range.style.right).toBe('60%')

    expect(input.type).toBe('number')
    expect(input.name).toBe('volume[0]')
    expect(input.value).toBe('40')
    expect(input.getAttribute('step')).toBe('5')
    expect(input.getAttribute('data-hidden')).toBe('')
    expect(input.getAttribute('aria-hidden')).toBe('true')
    expect(input.tabIndex).toBe(-1)
  })

  it('supports keyboard navigation and reports accepted updates / commits', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const commits = vi.fn()
    const { host } = mountView(() => (
      <SliderRoot
        defaultValue={[50]}
        onUpdateModelValue={updates}
        onValueCommit={commits}
      >
        <SliderTrack>
          <SliderThumb aria-label="Volume" />
        </SliderTrack>
      </SliderRoot>
    ))
    const thumb = host.querySelector<HTMLElement>('[role="slider"]')!

    thumb.focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('51')
    expect(updates).toHaveBeenLastCalledWith([51])
    expect(commits).toHaveBeenLastCalledWith([51])

    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('48')

    await user.keyboard('{ArrowUp}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('49')

    await user.keyboard('{ArrowDown}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('48')

    await user.keyboard('{PageUp}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('58')

    await user.keyboard('{PageDown}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('48')

    await user.keyboard('{Shift>}{ArrowRight}{/Shift}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('58')

    await user.keyboard('{Home}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('0')

    await user.keyboard('{End}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('100')
    expect(commits).toHaveBeenLastCalledWith([100])
  })

  it('honours step, min-relative snapping and a custom stepMultiplier', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <SliderRoot
        defaultValue={[20]}
        min={10}
        max={110}
        step={5}
        stepMultiplier={3}
      >
        <SliderTrack>
          <SliderThumb aria-label="Amount" />
        </SliderTrack>
      </SliderRoot>
    ))
    const thumb = host.querySelector<HTMLElement>('[role="slider"]')!

    thumb.focus()
    await user.keyboard('{PageUp}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('35')

    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('20')

    await user.keyboard('{ArrowRight}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('25')
  })

  it('keeps fractional stepping relative to min', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <SliderRoot min={0.5} step={0.1} defaultValue={[0.5]}>
        <SliderTrack>
          <SliderThumb aria-label="Temperature" />
        </SliderTrack>
      </SliderRoot>
    ))
    const thumb = host.querySelector<HTMLElement>('[role="slider"]')!

    thumb.focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('0.6')
  })

  it('maps keys for vertical, inverted and RTL sliders', async () => {
    const user = userEvent.setup()
    const first = mountView(() => (
      <SliderRoot defaultValue={[50]} orientation="vertical" inverted>
        <SliderTrack>
          <SliderThumb aria-label="Vertical" />
        </SliderTrack>
      </SliderRoot>
    ))
    const vertical = first.host.querySelector<HTMLElement>('[role="slider"]')!
    expect(vertical.getAttribute('aria-orientation')).toBe('vertical')
    expect(vertical.getAttribute('data-orientation')).toBe('vertical')

    vertical.focus()
    await user.keyboard('{ArrowUp}')
    await flush()
    expect(vertical.getAttribute('aria-valuenow')).toBe('49')
    await user.keyboard('{ArrowDown}')
    await flush()
    expect(vertical.getAttribute('aria-valuenow')).toBe('50')
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(vertical.getAttribute('aria-valuenow')).toBe('51')
    await user.keyboard('{ArrowLeft}')
    await flush()
    expect(vertical.getAttribute('aria-valuenow')).toBe('50')

    cleanupMounted()
    const second = mountView(() => (
      <SliderRoot defaultValue={[50]} dir="rtl">
        <SliderTrack>
          <SliderThumb aria-label="RTL" />
        </SliderTrack>
      </SliderRoot>
    ))
    const rtlRoot = second.host.querySelector<HTMLElement>('[data-slider-impl]')!
    const rtl = second.host.querySelector<HTMLElement>('[role="slider"]')!
    expect(rtlRoot.getAttribute('dir')).toBe('rtl')

    rtl.focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(rtl.getAttribute('aria-valuenow')).toBe('49')
    await user.keyboard('{ArrowLeft}')
    await flush()
    expect(rtl.getAttribute('aria-valuenow')).toBe('50')
  })

  it('supports multiple thumbs, accessible labels, independent control and minStepsBetweenThumbs', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <SliderRoot
        defaultValue={[30, 50]}
        step={10}
        minStepsBetweenThumbs={2}
      >
        <SliderTrack>
          <SliderRange />
          <SliderThumb data-thumb="a" />
          <SliderThumb data-thumb="b" />
        </SliderTrack>
      </SliderRoot>
    ))
    const thumbs = Array.from(
      host.querySelectorAll<HTMLElement>('[role="slider"]'),
    )
    const range = host.querySelector<HTMLElement>(
      '[data-slider-impl] span span',
    )!
    expect(thumbs).toHaveLength(2)
    expect(thumbs[0].getAttribute('aria-label')).toBe('Minimum')
    expect(thumbs[1].getAttribute('aria-label')).toBe('Maximum')
    expect(thumbs[0].getAttribute('aria-valuenow')).toBe('30')
    expect(thumbs[1].getAttribute('aria-valuenow')).toBe('50')
    expect(range.style.left).toBe('30%')
    expect(range.style.right).toBe('50%')

    // A 10-step move would leave a gap of 10, below the required 20.
    thumbs[0].focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(thumbs[0].getAttribute('aria-valuenow')).toBe('30')
    expect(thumbs[1].getAttribute('aria-valuenow')).toBe('50')

    // Moving the second thumb to 60 leaves an acceptable gap of 30.
    thumbs[1].focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(thumbs[0].getAttribute('aria-valuenow')).toBe('30')
    expect(thumbs[1].getAttribute('aria-valuenow')).toBe('60')

    // Moving the first thumb to 40 now leaves exactly the minimum gap of 20.
    thumbs[0].focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(thumbs[0].getAttribute('aria-valuenow')).toBe('40')
    expect(thumbs[1].getAttribute('aria-valuenow')).toBe('60')

    // Home always moves the first (minimum) thumb to min, regardless of which
    // thumb currently owns focus; the last thumb is left where it was.
    thumbs[1].focus()
    await user.keyboard('{Home}')
    await flush()
    expect(thumbs.map((thumb) => thumb.getAttribute('aria-valuenow'))).toEqual([
      '0',
      '60',
    ])
  })

  it('labels three or more thumbs with their position', () => {
    const { host } = mountView(() => (
      <SliderRoot defaultValue={[10, 50, 90]}>
        <SliderTrack>
          <SliderThumb />
          <SliderThumb />
          <SliderThumb />
        </SliderTrack>
      </SliderRoot>
    ))
    const labels = Array.from(
      host.querySelectorAll<HTMLElement>('[role="slider"]'),
    ).map((thumb) => thumb.getAttribute('aria-label'))
    expect(labels).toEqual(['Value 1 of 3', 'Value 2 of 3', 'Value 3 of 3'])
  })

  it('ignores keyboard and pointer interaction while disabled', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const commits = vi.fn()
    const { host } = mountView(() => (
      <SliderRoot
        disabled
        defaultValue={[50]}
        onUpdateModelValue={updates}
        onValueCommit={commits}
      >
        <SliderTrack>
          <SliderThumb aria-label="Disabled" />
        </SliderTrack>
      </SliderRoot>
    ))
    const root = host.querySelector<HTMLElement>('[data-slider-impl]')!
    const thumb = host.querySelector<HTMLElement>('[role="slider"]')!
    mockRect(root)

    expect(root.getAttribute('aria-disabled')).toBe('true')
    expect(root.getAttribute('data-disabled')).toBe('')
    expect(thumb.getAttribute('aria-disabled')).toBe('true')
    expect(thumb.getAttribute('data-disabled')).toBe('')
    expect(thumb.hasAttribute('tabindex')).toBe(false)

    thumb.focus()
    await user.keyboard('{ArrowRight}{PageUp}{Home}{End}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('50')
    expect(updates).not.toHaveBeenCalled()
    expect(commits).not.toHaveBeenCalled()

    await user.pointer([
      {
        keys: '[MouseLeft>]',
        target: root,
        coords: { clientX: 20, clientY: 5 },
      },
      { target: root, coords: { clientX: 80, clientY: 5 } },
      {
        keys: '[/MouseLeft]',
        target: root,
        coords: { clientX: 80, clientY: 5 },
      },
    ])
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('50')
    expect(updates).not.toHaveBeenCalled()
    expect(commits).not.toHaveBeenCalled()
  })

  it('supports controlled value updates and does not mirror a refused update', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <SliderRoot value={[25]} onUpdateModelValue={updates}>
        <SliderTrack>
          <SliderThumb aria-label="Controlled" />
        </SliderTrack>
      </SliderRoot>
    ))
    const thumb = host.querySelector<HTMLElement>('[role="slider"]')!

    thumb.focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(updates).toHaveBeenCalledTimes(1)
    expect(updates).toHaveBeenLastCalledWith([26])
    expect(thumb.getAttribute('aria-valuenow')).toBe('25')

    await user.keyboard('{ArrowRight}')
    await flush()
    expect(updates).toHaveBeenCalledTimes(2)
    expect(updates).toHaveBeenLastCalledWith([26])
    expect(thumb.getAttribute('aria-valuenow')).toBe('25')
  })

  it('accepts the repository-standard modelValue controlled prop', async () => {
    const user = userEvent.setup()
    function App() {
      const value = ref([10])
      return (
        <SliderRoot
          modelValue={value.value}
          onUpdateModelValue={(next) => {
            if (next) value.value = next
          }}
        >
          <SliderTrack>
            <SliderThumb aria-label="Model" />
          </SliderTrack>
        </SliderRoot>
      )
    }
    const { host } = mountView(() => <App />)
    const thumb = host.querySelector<HTMLElement>('[role="slider"]')!

    thumb.focus()
    await user.keyboard('{ArrowRight}')
    await flush()
    expect(thumb.getAttribute('aria-valuenow')).toBe('11')
  })

  it('drags along the track with pointer events and commits once', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const commits = vi.fn()
    const { host } = mountView(() => (
      <SliderRoot
        defaultValue={[50]}
        thumbAlignment="overflow"
        onUpdateModelValue={updates}
        onValueCommit={commits}
      >
        <SliderTrack>
          <SliderThumb aria-label="Drag" />
        </SliderTrack>
      </SliderRoot>
    ))
    const root = host.querySelector<HTMLElement>('[data-slider-impl]')!
    const thumb = host.querySelector<HTMLElement>('[role="slider"]')!
    mockRect(root)

    await user.pointer([
      {
        keys: '[MouseLeft>]',
        target: root,
        coords: { clientX: 25, clientY: 5 },
      },
      { target: root, coords: { clientX: 75, clientY: 5 } },
      {
        keys: '[/MouseLeft]',
        target: root,
        coords: { clientX: 75, clientY: 5 },
      },
    ])
    await flush()

    expect(updates).toHaveBeenLastCalledWith([75])
    expect(commits).toHaveBeenCalledTimes(1)
    expect(commits).toHaveBeenCalledWith([75])
    expect(thumb.getAttribute('aria-valuenow')).toBe('75')
  })

  it('drags the thumb nearest the pointer for a multi-thumb range', async () => {
    const user = userEvent.setup()
    const updates = vi.fn()
    const { host } = mountView(() => (
      <SliderRoot
        defaultValue={[20, 80]}
        thumbAlignment="overflow"
        onUpdateModelValue={updates}
      >
        <SliderTrack>
          <SliderRange />
          <SliderThumb data-thumb="a" />
          <SliderThumb data-thumb="b" />
        </SliderTrack>
      </SliderRoot>
    ))
    const root = host.querySelector<HTMLElement>('[data-slider-impl]')!
    const thumbs = Array.from(
      host.querySelectorAll<HTMLElement>('[role="slider"]'),
    )
    mockRect(root)

    await user.pointer([
      {
        keys: '[MouseLeft>]',
        target: thumbs[1],
        coords: { clientX: 80, clientY: 5 },
      },
      { target: root, coords: { clientX: 90, clientY: 5 } },
      {
        keys: '[/MouseLeft]',
        target: root,
        coords: { clientX: 90, clientY: 5 },
      },
    ])
    await flush()

    expect(updates).toHaveBeenLastCalledWith([20, 90])
    expect(thumbs[0].getAttribute('aria-valuenow')).toBe('20')
    expect(thumbs[1].getAttribute('aria-valuenow')).toBe('90')
  })

  it('commits bounds clamped at pointer-up when min/max change mid-drag', async () => {
    const commits = vi.fn()
    function App() {
      const bounds = ref({ min: 0, max: 100 })
      return (
        <div>
          <button
            data-testid="bounds"
            onClick={() => {
              bounds.value = { min: 40, max: 60 }
            }}
          >
            change
          </button>
          <SliderRoot
            defaultValue={[50]}
            min={bounds.value.min}
            max={bounds.value.max}
            thumbAlignment="overflow"
            onValueCommit={commits}
          >
            <SliderTrack>
              <SliderThumb aria-label="Bounds" />
            </SliderTrack>
          </SliderRoot>
        </div>
      )
    }
    const { host } = mountView(() => <App />)
    const root = host.querySelector<HTMLElement>('[data-slider-impl]')!
    mockRect(root)

    root.dispatchEvent(
      pointerEvent('pointerdown', { clientX: 50, clientY: 5 }),
    )
    root.dispatchEvent(
      pointerEvent('pointermove', { clientX: 85, clientY: 5 }),
    )
    await flush()
    host.querySelector<HTMLElement>('[data-testid="bounds"]')!.click()
    await flush()
    root.dispatchEvent(
      pointerEvent('pointerup', { clientX: 85, clientY: 5 }),
    )
    await flush()

    expect(commits).toHaveBeenCalledTimes(1)
    expect(commits).toHaveBeenCalledWith([60])
  })

  it('renders its ARIA structure and hidden inputs on the server', () => {
    const html = renderToString(
      <SliderRoot
        defaultValue={[20, 80]}
        min={0}
        max={100}
        orientation="vertical"
        name="range"
      >
        <SliderTrack>
          <SliderRange />
          <SliderThumb />
          <SliderThumb />
        </SliderTrack>
      </SliderRoot>,
    )

    expect(html).toContain('data-slider-impl')
    expect(html).toContain('data-orientation="vertical"')
    expect(html).toContain('role="slider"')
    expect(html).toContain('aria-valuenow="20"')
    expect(html).toContain('aria-valuenow="80"')
    expect(html).toContain('aria-valuemin="0"')
    expect(html).toContain('aria-valuemax="100"')
    expect(html).toContain('aria-valuetext="20"')
    expect(html).toContain('aria-orientation="vertical"')
    expect(html).toContain('aria-label="Minimum"')
    expect(html).toContain('aria-label="Maximum"')
    expect(html).toContain('name="range[0]"')
    expect(html).toContain('name="range[1]"')
    expect(html).toContain('type="number"')
    expect(html).toContain('data-hidden')
  })
})
