import { describe, expect, it } from 'vitest'
import { defineComponent } from 'actview'
import createLucideIcon from '../src/createLucideIcon'
import { coffee } from './testIconNodes'
import { render } from './render'

const Coffee = createLucideIcon('coffee', coffee)

describe('createLucideIcon', () => {
  it('creates a defineComponent icon with a display name', () => {
    expect((Coffee as any).name).toBe('Coffee')
  })

  it('renders the iconNode with Lucide props', () => {
    const App = defineComponent(() => () => (
      <Coffee size={32} color="blue" class="custom-coffee" />
    ))
    const svg = render(App).container.querySelector('svg')!

    expect(svg.getAttribute('width')).toBe('32')
    expect(svg.getAttribute('height')).toBe('32')
    expect(svg.getAttribute('stroke')).toBe('blue')
    expect(svg.getAttribute('class')).toBe(
      'lucide lucide-icon lucide-coffee custom-coffee',
    )
    expect(svg.querySelectorAll('path, line')).toHaveLength(5)
  })

  it('passes children through to the SVG element', () => {
    const App = defineComponent(() => () => (
      <Coffee>
        <desc>Hot coffee</desc>
      </Coffee>
    ))
    const svg = render(App).container.querySelector('svg')!

    expect(svg.hasAttribute('aria-hidden')).toBe(false)
    expect(svg.querySelector('desc')?.textContent).toBe('Hot coffee')
  })
})
