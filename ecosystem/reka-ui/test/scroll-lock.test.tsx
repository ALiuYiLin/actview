import { afterEach, describe, expect, it } from 'vitest'
import { acquireBodyScrollLock } from '../src/internal/layers'

const restores: Array<() => void> = []
const releases: Array<() => void> = []

function setViewportMetrics(
  innerWidth: number,
  clientWidth: number,
  lockedClientWidth = clientWidth,
  lockedBodyClientWidth = lockedClientWidth,
): void {
  const originalInner = Object.getOwnPropertyDescriptor(window, 'innerWidth')
  const originalClient = Object.getOwnPropertyDescriptor(
    document.documentElement,
    'clientWidth',
  )
  const originalBodyClient = Object.getOwnPropertyDescriptor(
    document.body,
    'clientWidth',
  )
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: innerWidth,
  })
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    get: () =>
      document.body?.style.overflow === 'hidden'
        ? lockedClientWidth
        : clientWidth,
  })
  Object.defineProperty(document.body, 'clientWidth', {
    configurable: true,
    get: () =>
      document.body?.style.overflow === 'hidden'
        ? lockedBodyClientWidth
        : clientWidth,
  })
  restores.push(() => {
    if (originalInner) {
      Object.defineProperty(window, 'innerWidth', originalInner)
    } else {
      delete (window as any).innerWidth
    }
    if (originalClient) {
      Object.defineProperty(
        document.documentElement,
        'clientWidth',
        originalClient,
      )
    } else {
      delete (document.documentElement as any).clientWidth
    }
    if (originalBodyClient) {
      Object.defineProperty(
        document.body,
        'clientWidth',
        originalBodyClient,
      )
    } else {
      delete (document.body as any).clientWidth
    }
  })
}

function lock(): () => void {
  const release = acquireBodyScrollLock(document)
  releases.push(release)
  return release
}

afterEach(() => {
  while (releases.length > 0) releases.pop()?.()
  while (restores.length > 0) restores.pop()?.()
  document.body.removeAttribute('style')
  document.documentElement.style.removeProperty('--scrollbar-width')
  document.documentElement.style.removeProperty('scrollbar-gutter')
})

describe('body scroll lock', () => {
  it('compensates the vertical scrollbar width and restores previous inline padding', () => {
    // The fallback path: the browser reclaims the scrollbar width.
    setViewportMetrics(1000, 985, 1000)
    document.body.style.paddingRight = '10px'

    const release = lock()
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.style.paddingRight).toBe('25px')
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('15px')

    release()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.style.paddingRight).toBe('10px')
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('')
  })

  it('uses the computed body padding when no inline padding exists', () => {
    setViewportMetrics(1200, 1185, 1200)
    const style = document.createElement('style')
    style.textContent = 'body { padding-right: 20px; }'
    document.head.appendChild(style)
    try {
      const release = lock()
      expect(document.body.style.paddingRight).toBe('35px')
      release()
      expect(document.body.style.paddingRight).toBe('')
    } finally {
      style.remove()
    }
  })

  it('does not add padding for overlay scrollbars or a zero-width layout', () => {
    setViewportMetrics(1000, 1000)
    const release = lock()
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.style.paddingRight).toBe('')
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('')
    release()

    setViewportMetrics(1000, 0, 0)
    const layoutless = lock()
    expect(document.body.style.paddingRight).toBe('')
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('')
    layoutless()
  })

  it('shares one compensation across nested locks and restores on the last release', () => {
    setViewportMetrics(1000, 985, 1000)
    document.body.style.paddingRight = '8px'

    const first = lock()
    const second = lock()
    expect(document.body.style.paddingRight).toBe('23px')
    expect(document.body.style.overflow).toBe('hidden')

    first()
    first()
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.style.paddingRight).toBe('23px')
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('15px')

    second()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.style.paddingRight).toBe('8px')
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('')
  })

  it('restores a pre-existing --scrollbar-width custom property', () => {
    setViewportMetrics(1000, 985, 1000)
    document.documentElement.style.setProperty('--scrollbar-width', '7px')

    const release = lock()
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('15px')
    release()
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('7px')
  })

  it('reserves the scrollbar gutter when supported so fixed layouts keep their width', () => {
    // The root's clientWidth may grow while the body still keeps its width.
    setViewportMetrics(1000, 985, 1000, 985)
    document.body.style.paddingRight = '10px'

    const release = lock()
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.body.style.paddingRight).toBe('10px')
    expect(
      document.documentElement.style.getPropertyValue('scrollbar-gutter'),
    ).toBe('stable')
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('15px')

    release()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.style.paddingRight).toBe('10px')
    expect(
      document.documentElement.style.getPropertyValue('scrollbar-gutter'),
    ).toBe('')
    expect(
      document.documentElement.style.getPropertyValue('--scrollbar-width'),
    ).toBe('')
  })

  it('restores a pre-existing scrollbar-gutter inline value', () => {
    setViewportMetrics(1000, 985, 985)
    document.documentElement.style.setProperty(
      'scrollbar-gutter',
      'stable both-edges',
    )
    const release = lock()
    expect(
      document.documentElement.style.getPropertyValue('scrollbar-gutter'),
    ).toBe('stable both-edges')
    release()
    expect(
      document.documentElement.style.getPropertyValue('scrollbar-gutter'),
    ).toBe('stable both-edges')
  })
})
