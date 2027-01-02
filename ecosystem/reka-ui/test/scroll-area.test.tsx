import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ref, renderToString } from 'actview'
import {
  ScrollAreaCorner,
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '@actview/reka-ui/scroll-area'
import type {
  ScrollAreaDirection,
  ScrollAreaOrientation,
  ScrollAreaType,
} from '@actview/reka-ui/scroll-area'
import { cleanupMounted, flush, mount, mountView } from './render'

const NativeResizeObserver = globalThis.ResizeObserver

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = []
  private readonly callback: ResizeObserverCallback
  private readonly targets = new Set<Element>()

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback
    FakeResizeObserver.instances.push(this)
  }

  observe(target: Element): void {
    this.targets.add(target)
  }

  unobserve(target: Element): void {
    this.targets.delete(target)
  }

  disconnect(): void {
    this.targets.clear()
  }

  static trigger(): void {
    for (const instance of [...FakeResizeObserver.instances]) {
      if (instance.targets.size === 0) continue
      const entries = [...instance.targets].map(
        (target) => ({ target }) as ResizeObserverEntry,
      )
      instance.callback(entries, instance as unknown as ResizeObserver)
    }
  }

  static reset(): void {
    FakeResizeObserver.instances = []
  }
}

beforeEach(() => {
  FakeResizeObserver.reset()
  ;(globalThis as any).ResizeObserver = FakeResizeObserver
})

afterEach(() => {
  cleanupMounted()
  ;(globalThis as any).ResizeObserver = NativeResizeObserver
  vi.restoreAllMocks()
})

function setBox(element: Element, values: Record<string, number>): void {
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(element, key, {
      configurable: true,
      get: () => value,
    })
  }
}

function makeRect(
  left: number,
  top: number,
  width: number,
  height: number,
): DOMRect {
  return {
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function remeasure(): Promise<void> {
  FakeResizeObserver.trigger()
  await flush()
}

function getByTestId<T extends HTMLElement = HTMLElement>(
  host: HTMLElement,
  id: string,
): T {
  const element = host.querySelector<T>(`[data-testid="${id}"]`)
  if (!element) throw new Error(`Missing [data-testid="${id}"]`)
  return element
}

interface ExampleProps {
  type?: ScrollAreaType
  dir?: ScrollAreaDirection
  scrollHideDelay?: number
  vertical?: boolean
  horizontal?: boolean
  corner?: boolean
  orientation?: ScrollAreaOrientation
}

function ScrollAreaExample(props: ExampleProps) {
  return (
    <ScrollAreaRoot
      type={props.type}
      dir={props.dir}
      scrollHideDelay={props.scrollHideDelay}
      data-testid="root"
    >
      <ScrollAreaViewport
        data-testid="viewport"
        aria-label="Scrollable content"
        style={{ width: '100px', height: '100px' }}
      >
        <div data-testid="content">content</div>
      </ScrollAreaViewport>
      {props.vertical !== false && (
        <ScrollAreaScrollbar
          data-testid="vbar"
          orientation="vertical"
          aria-label="Vertical scrollbar"
        >
          <ScrollAreaThumb data-testid="vthumb" />
        </ScrollAreaScrollbar>
      )}
      {props.horizontal && (
        <ScrollAreaScrollbar
          data-testid="hbar"
          orientation="horizontal"
          aria-label="Horizontal scrollbar"
        >
          <ScrollAreaThumb data-testid="hthumb" />
        </ScrollAreaScrollbar>
      )}
      {props.corner && <ScrollAreaCorner data-testid="corner" />}
    </ScrollAreaRoot>
  )
}

function applyVerticalOverflow(
  host: HTMLElement,
  contentHeight = 1000,
  viewportHeight = 100,
): { viewport: HTMLElement; vbar: HTMLElement } {
  const viewport = getByTestId(host, 'viewport')
  const vbar = getByTestId(host, 'vbar')
  setBox(viewport, {
    offsetHeight: viewportHeight,
    scrollHeight: contentHeight,
  })
  setBox(vbar, { clientHeight: 100, offsetHeight: 10, offsetWidth: 10 })
  return { viewport, vbar }
}

describe('ScrollArea rendering', () => {
  it('renders root, viewport, scrollbars, thumb and hides native scrollbars', async () => {
    const { host } = mountView(() => (
      <ScrollAreaExample type="always" horizontal corner />
    ))
    await flush()
    const root = getByTestId(host, 'root')
    const viewport = getByTestId(host, 'viewport')
    const vbar = getByTestId(host, 'vbar')
    const hbar = getByTestId(host, 'hbar')
    const vthumb = getByTestId(host, 'vthumb')

    expect(root.getAttribute('dir')).toBe('ltr')
    expect(root.style.position).toBe('relative')
    expect(root.style.getPropertyValue('--reka-scroll-area-corner-width')).toBe(
      '0px',
    )
    expect(
      root.style.getPropertyValue('--reka-scroll-area-corner-height'),
    ).toBe('0px')
    expect(viewport.getAttribute('data-reka-scroll-area-viewport')).toBe('')
    expect(viewport.getAttribute('tabindex')).toBe('0')
    expect(viewport.getAttribute('aria-label')).toBe('Scrollable content')
    expect(viewport.style.overflowX).toBe('scroll')
    expect(viewport.style.overflowY).toBe('scroll')
    expect(viewport.textContent).toContain('content')

    expect(vbar.getAttribute('data-orientation')).toBe('vertical')
    expect(hbar.getAttribute('data-orientation')).toBe('horizontal')
    expect(vbar.hasAttribute('data-scrollbarimpl')).toBe(true)
    expect(hbar.hasAttribute('data-scrollbarimpl')).toBe(true)
    expect(vbar.getAttribute('data-state')).toBe('visible')
    expect(hbar.getAttribute('data-state')).toBe('visible')
    expect(vbar.getAttribute('aria-label')).toBe('Vertical scrollbar')
    expect(hbar.getAttribute('aria-label')).toBe('Horizontal scrollbar')
    expect(vbar.style.bottom).toBe('var(--reka-scroll-area-corner-height)')
    expect(hbar.style.right).toBe('var(--reka-scroll-area-corner-width)')
    expect(vbar.style.getPropertyValue('--reka-scroll-area-thumb-height')).toBe(
      '18px',
    )
    expect(hbar.style.getPropertyValue('--reka-scroll-area-thumb-width')).toBe(
      '18px',
    )

    // Without layout the thumb reports that there is nothing to scroll.
    expect(vthumb.getAttribute('data-state')).toBe('hidden')
    expect(vthumb.style.width).toBe('var(--reka-scroll-area-thumb-width)')
    expect(vthumb.style.height).toBe('var(--reka-scroll-area-thumb-height)')
    // A corner needs non-zero scrollbar sizes, which zero-layout environments lack.
    expect(host.querySelector('[data-testid="corner"]')).toBeNull()

    const injectedStyle = Array.from(host.querySelectorAll('style'))
      .map((element) => element.textContent ?? '')
      .join('')
    expect(injectedStyle).toContain('[data-reka-scroll-area-viewport]')
    expect(injectedStyle).toContain('scrollbar-width:none')
    expect(injectedStyle).toContain('::-webkit-scrollbar')
  })

  it('supports asChild targets, viewport tabIndex overrides and nonce', async () => {
    const { host } = mountView(() => (
      <ScrollAreaRoot type="always" asChild dir="rtl">
        <section data-testid="root" class="custom-root">
          <ScrollAreaViewport
            data-testid="viewport"
            tabIndex={-1}
            nonce="test-nonce"
            asChild
          >
            <div data-testid="content" class="custom-content">
              content
            </div>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar data-testid="vbar">
            <ScrollAreaThumb asChild>
              <div data-testid="vthumb" class="custom-thumb" />
            </ScrollAreaThumb>
          </ScrollAreaScrollbar>
        </section>
      </ScrollAreaRoot>
    ))
    await flush()

    const root = getByTestId(host, 'root')
    expect(root.tagName).toBe('SECTION')
    expect(root.classList.contains('custom-root')).toBe(true)
    expect(root.style.position).toBe('relative')
    expect(root.getAttribute('dir')).toBe('rtl')
    const viewport = getByTestId(host, 'viewport')
    expect(viewport.tagName).toBe('DIV')
    expect(viewport.getAttribute('tabindex')).toBe('-1')
    // The outer viewport stays a div; asChild merges into the content wrapper.
    expect(
      getByTestId(host, 'content').classList.contains('custom-content'),
    ).toBe(true)
    expect(host.querySelector('style')?.getAttribute('nonce')).toBe(
      'test-nonce',
    )
    const vthumb = getByTestId(host, 'vthumb')
    expect(vthumb.tagName).toBe('DIV')
    expect(vthumb.classList.contains('custom-thumb')).toBe(true)
    expect(vthumb.getAttribute('data-state')).toBe('hidden')
    expect(vthumb.style.width).toBe('var(--reka-scroll-area-thumb-width)')
  })

  it('removes tabindex when the user passes null or undefined', async () => {
    const { host: first } = mountView(() => (
      <ScrollAreaRoot type="always">
        <ScrollAreaViewport data-testid="viewport" tabindex={null}>
          content
        </ScrollAreaViewport>
      </ScrollAreaRoot>
    ))
    await flush()
    expect(getByTestId(first, 'viewport').hasAttribute('tabindex')).toBe(false)

    const { host: second } = mountView(() => (
      <ScrollAreaRoot type="always">
        <ScrollAreaViewport data-testid="viewport" tabIndex={undefined}>
          content
        </ScrollAreaViewport>
      </ScrollAreaRoot>
    ))
    await flush()
    expect(getByTestId(second, 'viewport').hasAttribute('tabindex')).toBe(false)
  })
})

describe('ScrollArea measurement and visibility modes', () => {
  it('always renders, sizes the thumb and syncs it with vertical and horizontal scroll', async () => {
    const { host } = mountView(() => (
      <ScrollAreaExample type="always" horizontal />
    ))
    await flush()
    const viewport = getByTestId(host, 'viewport')
    const vbar = getByTestId(host, 'vbar')
    const vthumb = getByTestId(host, 'vthumb')
    const hbar = getByTestId(host, 'hbar')
    const hthumb = getByTestId(host, 'hthumb')

    setBox(viewport, {
      offsetHeight: 100,
      scrollHeight: 1000,
      offsetWidth: 100,
      scrollWidth: 1000,
    })
    setBox(vbar, { clientHeight: 100 })
    setBox(hbar, { clientWidth: 100 })
    await remeasure()

    expect(vbar.style.getPropertyValue('--reka-scroll-area-thumb-height')).toBe(
      '18px',
    )
    expect(hbar.style.getPropertyValue('--reka-scroll-area-thumb-width')).toBe(
      '18px',
    )
    expect(vthumb.getAttribute('data-state')).toBe('visible')
    expect(hthumb.getAttribute('data-state')).toBe('visible')
    expect(vthumb.style.transform).toBe('translate3d(0, 0px, 0)')
    expect(hthumb.style.transform).toBe('translate3d(0px, 0, 0)')

    viewport.scrollTop = 450
    viewport.dispatchEvent(new Event('scroll'))
    await flush()
    expect(vthumb.style.transform).toBe('translate3d(0, 41px, 0)')

    viewport.scrollLeft = 225
    viewport.dispatchEvent(new Event('scroll'))
    await flush()
    expect(hthumb.style.transform).toBe('translate3d(20.5px, 0, 0)')

    // A non-overflowing axis hides only its thumb; `always` keeps the bar mounted.
    setBox(viewport, { scrollHeight: 100 })
    await remeasure()
    expect(getByTestId(host, 'vthumb').getAttribute('data-state')).toBe(
      'hidden',
    )
    expect(getByTestId(host, 'vbar').getAttribute('data-state')).toBe('visible')
  })

  it('auto shows only axes that overflow and reacts to content changes', async () => {
    const { host } = mountView(() => (
      <ScrollAreaExample type="auto" horizontal />
    ))
    await flush()
    const viewport = getByTestId(host, 'viewport')
    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()
    expect(host.querySelector('[data-testid="hbar"]')).toBeNull()

    setBox(viewport, {
      offsetHeight: 100,
      scrollHeight: 300,
      offsetWidth: 100,
      scrollWidth: 100,
    })
    await remeasure()
    expect(getByTestId(host, 'vbar').getAttribute('data-state')).toBe('visible')
    expect(host.querySelector('[data-testid="hbar"]')).toBeNull()

    setBox(viewport, { scrollWidth: 300 })
    await remeasure()
    expect(getByTestId(host, 'hbar').getAttribute('data-state')).toBe('visible')

    setBox(viewport, { scrollHeight: 100, scrollWidth: 100 })
    await remeasure()
    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()
    expect(host.querySelector('[data-testid="hbar"]')).toBeNull()
  })

  it('hover reveals an overflowing scrollbar while the pointer is over the area', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <ScrollAreaExample type="hover" scrollHideDelay={30} />
    ))
    await flush()
    const root = getByTestId(host, 'root')
    const viewport = getByTestId(host, 'viewport')
    setBox(viewport, { offsetHeight: 100, scrollHeight: 300 })
    await remeasure()

    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()
    await user.hover(root)
    await flush()
    const vbar = getByTestId(host, 'vbar')
    expect(vbar.getAttribute('data-state')).toBe('visible')

    await user.unhover(root)
    await wait(80)
    await flush()
    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()

    // Hovering without overflow must not render a scrollbar.
    setBox(viewport, { scrollHeight: 100 })
    await remeasure()
    await user.hover(root)
    await flush()
    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()
    await user.unhover(root)
  })

  it('glimpse briefly reveals on enter, then hides until scrolling', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <ScrollAreaExample type="glimpse" scrollHideDelay={30} />
    ))
    await flush()
    const root = getByTestId(host, 'root')
    const viewport = getByTestId(host, 'viewport')
    setBox(viewport, { offsetHeight: 100, scrollHeight: 400 })
    await remeasure()
    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()

    await user.hover(root)
    await flush()
    expect(getByTestId(host, 'vbar').getAttribute('data-state')).toBe('visible')
    await wait(80)
    await flush()
    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()

    viewport.scrollTop = 40
    viewport.dispatchEvent(new Event('scroll'))
    await flush()
    expect(host.querySelector('[data-testid="vbar"]')).not.toBeNull()
    await wait(180)
    await flush()
    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()
    await user.unhover(root)
  })

  it('scroll shows on scroll, survives pointer hover and hides after the delay', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <ScrollAreaExample type="scroll" scrollHideDelay={30} />
    ))
    await flush()
    const viewport = getByTestId(host, 'viewport')
    setBox(viewport, { offsetHeight: 100, scrollHeight: 400 })

    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()
    viewport.scrollTop = 40
    viewport.dispatchEvent(new Event('scroll'))
    await flush()
    const vbar = getByTestId(host, 'vbar')
    expect(vbar.getAttribute('data-state')).toBe('visible')

    await user.hover(vbar)
    await wait(180)
    await flush()
    const stillVisible = getByTestId(host, 'vbar')
    expect(stillVisible.getAttribute('data-state')).toBe('visible')

    await user.unhover(stillVisible)
    await wait(80)
    await flush()
    expect(host.querySelector('[data-testid="vbar"]')).toBeNull()
  })

  it('forceMount keeps an auto scrollbar mounted while hidden', async () => {
    const { host } = mountView(() => (
      <ScrollAreaRoot type="auto" scrollHideDelay={20} data-testid="root">
        <ScrollAreaViewport data-testid="viewport">content</ScrollAreaViewport>
        <ScrollAreaScrollbar data-testid="bar" forceMount>
          <ScrollAreaThumb data-testid="thumb" />
        </ScrollAreaScrollbar>
      </ScrollAreaRoot>
    ))
    await flush()
    const bar = getByTestId(host, 'bar')
    expect(bar.getAttribute('data-state')).toBe('hidden')
    expect(getByTestId(host, 'thumb').getAttribute('data-state')).toBe('hidden')

    const viewport = getByTestId(host, 'viewport')
    setBox(viewport, { offsetHeight: 100, scrollHeight: 300 })
    await remeasure()
    expect(getByTestId(host, 'bar').getAttribute('data-state')).toBe('visible')
    setBox(viewport, { scrollHeight: 100 })
    await remeasure()
    expect(getByTestId(host, 'bar').getAttribute('data-state')).toBe('hidden')
  })
})

describe('ScrollArea interaction', () => {
  it('drags the thumb to scroll and jumps when the track is pressed', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => <ScrollAreaExample type="always" />)
    await flush()
    const { viewport, vbar } = applyVerticalOverflow(host)
    const vthumb = getByTestId(host, 'vthumb')
    await remeasure()
    expect(vthumb.getAttribute('data-state')).toBe('visible')

    vi.spyOn(vbar, 'getBoundingClientRect').mockReturnValue(
      makeRect(0, 0, 10, 100),
    )
    vi.spyOn(vthumb, 'getBoundingClientRect').mockReturnValue(
      makeRect(0, 0, 10, 18),
    )

    await user.pointer([
      { keys: '[MouseLeft>]', target: vthumb, coords: { x: 5, y: 9 } },
      { target: vbar, coords: { x: 5, y: 91 } },
    ])
    await flush()
    expect(viewport.scrollTop).toBeCloseTo(900)
    expect(document.body.style.getPropertyValue('-webkit-user-select')).toBe(
      'none',
    )

    await user.pointer([
      { keys: '[/MouseLeft]', target: vbar, coords: { x: 5, y: 91 } },
    ])
    await flush()
    expect(document.body.style.getPropertyValue('-webkit-user-select')).toBe('')

    // After pointerup, moving the pointer must not keep dragging.
    viewport.scrollTop = 0
    await user.pointer({ target: vbar, coords: { x: 5, y: 20 } })
    await flush()
    expect(viewport.scrollTop).toBe(0)

    // Pressing the bare track centers the thumb on the pointer.
    await user.pointer([
      { keys: '[MouseLeft>]', target: vbar, coords: { x: 5, y: 50 } },
      { keys: '[/MouseLeft]', target: vbar, coords: { x: 5, y: 50 } },
    ])
    await flush()
    expect(viewport.scrollTop).toBeCloseTo(450)
  })

  it('drags the horizontal thumb in RTL using negative scroll positions', async () => {
    const user = userEvent.setup()
    const { host } = mountView(() => (
      <ScrollAreaExample type="always" horizontal dir="rtl" />
    ))
    await flush()
    const root = getByTestId(host, 'root')
    const viewport = getByTestId(host, 'viewport')
    const hbar = getByTestId(host, 'hbar')
    const hthumb = getByTestId(host, 'hthumb')
    expect(root.getAttribute('dir')).toBe('rtl')
    expect(hbar.style.left).toBe('var(--reka-scroll-area-corner-width)')
    expect(hbar.style.right).toBe('')
    expect(getByTestId(host, 'vbar').style.left).toBe('0px')

    setBox(viewport, {
      offsetWidth: 100,
      scrollWidth: 1000,
      offsetHeight: 100,
      scrollHeight: 100,
    })
    setBox(hbar, { clientWidth: 100 })
    await remeasure()
    expect(hthumb.getAttribute('data-state')).toBe('visible')
    expect(hthumb.style.transform).toBe('translate3d(0px, 0, 0)')
    vi.spyOn(hbar, 'getBoundingClientRect').mockReturnValue(
      makeRect(0, 0, 100, 10),
    )
    vi.spyOn(hthumb, 'getBoundingClientRect').mockReturnValue(
      makeRect(0, 0, 18, 10),
    )

    await user.pointer([
      { keys: '[MouseLeft>]', target: hthumb, coords: { x: 9, y: 5 } },
    ])
    await flush()
    expect(viewport.scrollLeft).toBe(-900)
    viewport.dispatchEvent(new Event('scroll'))
    await flush()
    expect(hthumb.style.transform).toBe('translate3d(-82px, 0, 0)')
    await user.pointer([
      { target: hbar, coords: { x: 91, y: 5 } },
      { keys: '[/MouseLeft]', target: hbar, coords: { x: 91, y: 5 } },
    ])
    await flush()
    expect(viewport.scrollLeft).toBeCloseTo(0)
    viewport.dispatchEvent(new Event('scroll'))
    await flush()
    expect(hthumb.style.transform).toBe('translate3d(0px, 0, 0)')
  })

  it('routes wheel on the scrollbar to the viewport but leaves native scrolling alone', async () => {
    const { host } = mountView(() => (
      <ScrollAreaExample type="always" horizontal />
    ))
    await flush()
    const { viewport, vbar } = applyVerticalOverflow(host)
    const hbar = getByTestId(host, 'hbar')
    setBox(viewport, { offsetWidth: 100, scrollWidth: 300 })
    setBox(vbar, { clientHeight: 100 })
    setBox(hbar, { clientWidth: 100 })
    await remeasure()

    const first = new WheelEvent('wheel', {
      deltaY: 50,
      bubbles: true,
      cancelable: true,
    })
    vbar.dispatchEvent(first)
    expect(viewport.scrollTop).toBe(50)
    expect(first.defaultPrevented).toBe(true)

    // At the end of the scroll range the page keeps its own wheel handling.
    viewport.scrollTop = 850
    const atEnd = new WheelEvent('wheel', {
      deltaY: 100,
      bubbles: true,
      cancelable: true,
    })
    vbar.dispatchEvent(atEnd)
    expect(atEnd.defaultPrevented).toBe(false)

    // Horizontal bars prefer the dominant wheel axis.
    const horizontal = new WheelEvent('wheel', {
      deltaX: 30,
      deltaY: 5,
      bubbles: true,
      cancelable: true,
    })
    hbar.dispatchEvent(horizontal)
    expect(viewport.scrollLeft).toBe(30)
    expect(horizontal.defaultPrevented).toBe(true)

    // Wheel and keyboard events on the viewport are not intercepted: native
    // browser scrolling remains in charge there.
    const nativeWheel = new WheelEvent('wheel', {
      deltaY: 40,
      bubbles: true,
      cancelable: true,
    })
    viewport.dispatchEvent(nativeWheel)
    expect(nativeWheel.defaultPrevented).toBe(false)
    const keydown = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    })
    viewport.dispatchEvent(keydown)
    expect(keydown.defaultPrevented).toBe(false)
  })

  it('renders a corner only when both bars have size and keeps RTL placement', async () => {
    const { host } = mountView(() => (
      <ScrollAreaExample type="always" horizontal corner />
    ))
    await flush()
    const root = getByTestId(host, 'root')
    const hbar = getByTestId(host, 'hbar')
    const vbar = getByTestId(host, 'vbar')
    setBox(vbar, { offsetWidth: 12 })
    setBox(hbar, { offsetHeight: 14 })
    await remeasure()
    const corner = getByTestId(host, 'corner')
    expect(corner.style.width).toBe('12px')
    expect(corner.style.height).toBe('14px')
    expect(corner.style.position).toBe('absolute')
    expect(corner.style.right).toBe('0px')
    expect(corner.style.bottom).toBe('0px')
    expect(root.style.getPropertyValue('--reka-scroll-area-corner-width')).toBe(
      '12px',
    )
    expect(
      root.style.getPropertyValue('--reka-scroll-area-corner-height'),
    ).toBe('14px')

    // Removing the scrollbars removes the corner and clears the CSS variables.
    setBox(vbar, { offsetWidth: 0 })
    setBox(hbar, { offsetHeight: 0 })
    await remeasure()
    expect(host.querySelector('[data-testid="corner"]')).toBeNull()
    expect(root.style.getPropertyValue('--reka-scroll-area-corner-width')).toBe(
      '0px',
    )
  })
})

describe('ScrollArea reactivity and SSR', () => {
  it('switches type and orientation reactively, updating the viewport overflow', async () => {
    let type = ref<ScrollAreaType>('hover')
    let orientation = ref<ScrollAreaOrientation>('vertical')
    function App() {
      return (
        <ScrollAreaRoot type={type.value} data-testid="root">
          <ScrollAreaViewport data-testid="viewport">
            content
          </ScrollAreaViewport>
          <ScrollAreaScrollbar
            data-testid="bar"
            orientation={orientation.value}
          >
            <ScrollAreaThumb />
          </ScrollAreaScrollbar>
        </ScrollAreaRoot>
      )
    }
    const { host } = mount(App)
    await flush()
    const viewport = getByTestId(host, 'viewport')
    setBox(viewport, { offsetHeight: 100, scrollHeight: 300 })
    await remeasure()
    // Hover mode is not visible until hovered.
    expect(host.querySelector('[data-testid="bar"]')).toBeNull()

    type.value = 'always'
    await flush()
    const verticalBar = getByTestId(host, 'bar')
    expect(verticalBar.getAttribute('data-orientation')).toBe('vertical')
    expect(verticalBar.getAttribute('data-state')).toBe('visible')
    expect(viewport.style.overflowY).toBe('scroll')
    expect(viewport.style.overflowX).toBe('hidden')

    orientation.value = 'horizontal'
    await flush()
    const horizontalBar = getByTestId(host, 'bar')
    expect(horizontalBar.getAttribute('data-orientation')).toBe('horizontal')
    expect(viewport.style.overflowX).toBe('scroll')
    expect(viewport.style.overflowY).toBe('hidden')

    type.value = 'auto'
    await flush()
    // No horizontal overflow in the mocked layout, so the auto bar unmounts.
    expect(host.querySelector('[data-testid="bar"]')).toBeNull()
  })

  it('server-renders and mounts without ResizeObserver or layout without crashing', async () => {
    ;(globalThis as any).ResizeObserver = undefined
    const html = renderToString(
      <ScrollAreaRoot type="always" dir="rtl">
        <ScrollAreaViewport>
          <div>SSR content</div>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar>
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaCorner />
      </ScrollAreaRoot>,
    )
    expect(html).toContain('data-reka-scroll-area-viewport')
    expect(html).toContain('SSR content')
    expect(html).toContain('dir="rtl"')
    expect(html).toContain('data-orientation="vertical"')
    expect(html).toContain('data-orientation="horizontal"')
    expect(html).toContain('data-scrollbarimpl')
    expect(html).toContain('scrollbar-width:none')
    // Corner and thumbs cannot measure on the server.
    expect(html).toContain('data-state="hidden"')

    const { host } = mountView(() => (
      <ScrollAreaExample type="auto" horizontal />
    ))
    await flush()
    expect(getByTestId(host, 'viewport').textContent).toContain('content')
    expect(getByTestId(host, 'root').style.position).toBe('relative')

    const always = mountView(() => <ScrollAreaExample type="always" />)
    await flush()
    expect(getByTestId(always.host, 'vbar').getAttribute('data-state')).toBe(
      'visible',
    )
    expect(getByTestId(always.host, 'vthumb').getAttribute('data-state')).toBe(
      'hidden',
    )
  })
})
