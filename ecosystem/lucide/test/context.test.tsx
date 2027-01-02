import { describe, expect, it } from 'vitest'
import {
  defineComponent,
  nextTick,
  reactive,
  renderToStringAsync,
} from 'actview'
import createLucideIcon from '../src/createLucideIcon'
import { LucideProvider } from '../src/context'
import { house } from './testIconNodes'
import { render } from './render'

const House = createLucideIcon('house', house)

describe('LucideProvider', () => {
  it('renders icons with default props when no provider is used', () => {
    const App = defineComponent(() => () => <House />)
    const svg = render(App).container.querySelector('svg')!

    expect(svg.getAttribute('width')).toBe('24')
    expect(svg.getAttribute('height')).toBe('24')
    expect(svg.getAttribute('stroke')).toBe('currentColor')
    expect(svg.getAttribute('stroke-width')).toBe('2')
  })

  it('provides size, color, strokeWidth and class to icons', () => {
    const App = defineComponent(() => () => (
      <LucideProvider
        size={48}
        color="red"
        strokeWidth={4}
        class="provider-class"
      >
        <House class="icon-class" />
      </LucideProvider>
    ))
    const svg = render(App).container.querySelector('svg')!

    expect(svg.getAttribute('width')).toBe('48')
    expect(svg.getAttribute('height')).toBe('48')
    expect(svg.getAttribute('stroke')).toBe('red')
    expect(svg.getAttribute('stroke-width')).toBe('4')
    expect(svg.getAttribute('class')).toBe(
      'lucide lucide-icon provider-class lucide-house icon-class',
    )
  })

  it('supports absoluteStrokeWidth from the provider', () => {
    const App = defineComponent(() => () => (
      <LucideProvider size={48} strokeWidth={2} absoluteStrokeWidth>
        <House />
      </LucideProvider>
    ))
    const svg = render(App).container.querySelector('svg')!

    // 2 * 24 / 48 = 1
    expect(svg.getAttribute('stroke-width')).toBe('1')
  })

  it('supports multiple children', () => {
    const App = defineComponent(() => () => (
      <LucideProvider size={32}>
        <House />
        <House />
      </LucideProvider>
    ))
    const container = render(App).container

    expect(container.querySelectorAll('svg')).toHaveLength(2)
  })

  it('lets icon props override provider props', () => {
    const App = defineComponent(() => () => (
      <LucideProvider size={48} color="red" strokeWidth={4}>
        <House size={24} color="blue" strokeWidth={2} />
      </LucideProvider>
    ))
    const svg = render(App).container.querySelector('svg')!

    expect(svg.getAttribute('width')).toBe('24')
    expect(svg.getAttribute('height')).toBe('24')
    expect(svg.getAttribute('stroke')).toBe('blue')
    expect(svg.getAttribute('stroke-width')).toBe('2')
  })

  it('updates icons reactively when provider props change', async () => {
    const state = reactive({ size: 48 })
    const App = defineComponent(() => () => (
      <LucideProvider size={state.size}>
        <House />
      </LucideProvider>
    ))
    const svg = render(App).container.querySelector('svg')!

    expect(svg.getAttribute('width')).toBe('48')

    state.size = 64
    await nextTick()

    expect(svg.getAttribute('width')).toBe('64')
    expect(svg.getAttribute('height')).toBe('64')
  })

  it('works with the current SSR renderer through Context', async () => {
    const html = await renderToStringAsync(
      <LucideProvider
        size={48}
        color="red"
        strokeWidth={3}
        class="provider-class"
      >
        <House class="icon-class" />
      </LucideProvider>,
    )

    expect(html).toContain('width="48"')
    expect(html).toContain('stroke="red"')
    expect(html).toContain('stroke-width="3"')
    expect(html).toContain(
      'lucide lucide-icon provider-class lucide-house icon-class',
    )
  })
})
