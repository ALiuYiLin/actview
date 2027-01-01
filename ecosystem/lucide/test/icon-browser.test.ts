import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'actview'
import IconBrowser from '../docs/.vitepress/components/IconBrowser'
import { lucideIcons } from '../docs/data/icon-metadata'
import { render } from './render'

const iconMetadata = new Map(lucideIcons.map((icon) => [icon.name, icon]))

function mountBrowser(): Element {
  return render(IconBrowser).container
}

function cardNames(container: Element): string[] {
  return Array.from(
    container.querySelectorAll('.lucide-browser__name'),
    (element) => element.textContent ?? '',
  )
}

function search(container: Element, value: string): void {
  const input = container.querySelector<HTMLInputElement>(
    'input[type="search"]',
  )

  if (!input) throw new Error('Missing icon search input')

  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function clickCategory(container: Element, title: string): void {
  const button = container.querySelector<HTMLButtonElement>(
    `button[title="${title}"]`,
  )

  if (!button) throw new Error(`Missing category button: ${title}`)

  button.click()
}

function findButton(container: Element, text: string): HTMLButtonElement {
  const button = Array.from(container.querySelectorAll('button')).find(
    (element) => element.textContent?.includes(text),
  )

  if (!button) throw new Error(`Missing button: ${text}`)

  return button
}

describe('docs icon browser', () => {
  it('renders the first page of icons and all categories', () => {
    const container = mountBrowser()

    expect(cardNames(container)).toHaveLength(96)
    expect(
      container.querySelectorAll('.lucide-browser__chip'),
    ).toHaveLength(43)
    expect(container.querySelector('input[type="search"]')).not.toBeNull()
  })

  it('filters by name and tags, ranks name matches, and loads more icons', async () => {
    const container = mountBrowser()

    search(container, 'square square')
    await nextTick()

    expect(cardNames(container)[0]).toBe('SquareSquare')

    search(container, 'float')
    await nextTick()

    expect(cardNames(container)).toContain('SquareSquare')

    search(container, '')
    await nextTick()

    findButton(container, '加载更多').click()
    await nextTick()

    expect(cardNames(container)).toHaveLength(192)
  })

  it('filters by category, renders an empty state, and resets filters', async () => {
    const container = mountBrowser()

    clickCategory(container, 'Layout')
    await nextTick()

    const layoutIcons = cardNames(container)
    expect(layoutIcons.length).toBeGreaterThan(0)
    for (const name of layoutIcons) {
      expect(iconMetadata.get(name)?.categories).toContain('layout')
    }

    search(container, 'squaresquare')
    clickCategory(container, 'Animals')
    await nextTick()

    expect(cardNames(container)).toHaveLength(0)
    expect(container.textContent).toContain('没有找到匹配的图标')

    findButton(container, '重置筛选').click()
    await nextTick()

    expect(cardNames(container)).toHaveLength(96)
  })

  it('copies a root named import when an icon is clicked', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })

    try {
      const container = mountBrowser()
      const card = container.querySelector<HTMLButtonElement>(
        '.lucide-browser__card',
      )

      if (!card) throw new Error('Missing icon card')

      const name = card.querySelector('.lucide-browser__name')?.textContent ?? ''
      card.click()

      await new Promise((resolve) => setTimeout(resolve, 0))
      await nextTick()

      expect(writeText).toHaveBeenCalledWith(
        `import { ${name} } from '@actview/lucide'`,
      )
      expect(card.classList.contains('is-copied')).toBe(true)
      expect(
        container.querySelector('.lucide-browser__status')?.textContent,
      ).toContain(`已复制 import { ${name} } from '@actview/lucide'`)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
