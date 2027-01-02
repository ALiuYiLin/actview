import { describe, expect, test } from 'vitest'
import { defineLoader } from 'node/plugins/staticDataPlugin'
import { webFontsPlugin } from 'node/plugins/webFontsPlugin'

describe('node/plugins', () => {
  const css = [
    '@font-face { font-family: Test; src: url(test.woff2); }',
    '/* webfont-marker-begin */',
    '.marker { color: red; }',
    '/* webfont-marker-end */',
    'body { color: black; }',
  ].join('\n')

  test('keeps local font CSS when webfonts are disabled', () => {
    const plugin = webFontsPlugin(false)
    const result = (plugin.transform as any).call({}, css, '/fonts.css')

    expect(result).toContain('@font-face')
    expect(result).not.toContain('webfont-marker-begin')
    expect(result).not.toContain('.marker')
    expect(result).toContain('body')
  })

  test('extracts inline webfont CSS when webfonts are enabled', () => {
    const plugin = webFontsPlugin(true)
    const result = (plugin.transform as any).call({}, css, '/fonts.css')

    expect(result).toContain('.marker')
    expect(result).not.toContain('@font-face')
    expect(result).not.toContain('body { color: black; }')
  })

  test('exposes data loaders without a framework runtime', async () => {
    const loader = defineLoader({
      watch: '*.md',
      async load(watchedFiles) {
        return watchedFiles.length
      },
    })

    expect(loader.watch).toBe('*.md')
    expect(await loader.load(['a.md', 'b.md'])).toBe(2)
  })
})
