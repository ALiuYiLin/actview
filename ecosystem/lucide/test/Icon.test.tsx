import { describe, expect, it } from 'vitest'
import { defineComponent } from 'actview'
import Icon from '../src/Icon'
import { airVent } from './testIconNodes'
import { render } from './render'

const renderIcon = (component: any) =>
  render(component).container.querySelector('svg')!

describe('Icon', () => {
  it('renders default SVG attributes', () => {
    const App = defineComponent(() => () => <Icon iconNode={airVent} />)
    const svg = renderIcon(App)

    expect(svg).toBeDefined()
    expect(svg.getAttribute('width')).toBe('24')
    expect(svg.getAttribute('height')).toBe('24')
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24')
    expect(svg.getAttribute('fill')).toBe('none')
    expect(svg.getAttribute('stroke')).toBe('currentColor')
    expect(svg.getAttribute('stroke-width')).toBe('2')
    expect(svg.querySelectorAll('path')).toHaveLength(4)
  })

  it('applies size, color, strokeWidth and absoluteStrokeWidth', () => {
    const App = defineComponent(() => () => (
      <Icon
        iconNode={airVent}
        size={48}
        color="red"
        strokeWidth={4}
        absoluteStrokeWidth
      />
    ))
    const svg = renderIcon(App)

    expect(svg.getAttribute('width')).toBe('48')
    expect(svg.getAttribute('height')).toBe('48')
    expect(svg.getAttribute('stroke')).toBe('red')
    // 4 * 24 / 48 = 2
    expect(svg.getAttribute('stroke-width')).toBe('2')
  })

  it('normalizes camelCase SVG props to kebab-case attributes', () => {
    const App = defineComponent(() => () => (
      <Icon iconNode={airVent} strokeLinecap="butt" strokeLinejoin="bevel" />
    ))
    const svg = renderIcon(App)

    expect(svg.getAttribute('stroke-linecap')).toBe('butt')
    expect(svg.getAttribute('stroke-linejoin')).toBe('bevel')
  })

  it('merges classes', () => {
    const App = defineComponent(() => () => (
      <Icon iconNode={airVent} class="icon-class" />
    ))
    const svg = renderIcon(App)

    expect(svg.getAttribute('class')).toBe(
      'lucide lucide-icon icon-class',
    )
  })

  it('sets aria-hidden by default', () => {
    const App = defineComponent(() => () => <Icon iconNode={airVent} />)

    expect(renderIcon(App).getAttribute('aria-hidden')).toBe('true')
  })

  it('does not set aria-hidden when an aria prop is present', () => {
    const App = defineComponent(() => () => (
      <Icon iconNode={airVent} aria-label="Air conditioning" />
    ))

    expect(renderIcon(App).hasAttribute('aria-hidden')).toBe(false)
  })

  it('does not set aria-hidden when children are present', () => {
    const App = defineComponent(() => () => (
      <Icon iconNode={airVent}>
        <desc>Air conditioning</desc>
      </Icon>
    ))
    const svg = renderIcon(App)

    expect(svg.hasAttribute('aria-hidden')).toBe(false)
    expect(svg.querySelector('desc')?.textContent).toBe(
      'Air conditioning',
    )
  })

  it('passes an explicit aria-hidden through with current ARIA semantics', () => {
    const App = defineComponent(() => () => (
      <Icon iconNode={airVent} aria-hidden={false} />
    ))

    expect(renderIcon(App).getAttribute('aria-hidden')).toBe('false')
  })

  it('binds a jsx-scoped scope id to the svg element', () => {
    const App = defineComponent(() => () => (
      <Icon iconNode={airVent} scopedId="data-v-test" />
    ))
    const svg = renderIcon(App)

    expect(svg.getAttribute('data-v-test')).toBe('')
    expect(svg.hasAttribute('scopedId')).toBe(false)
  })
})
