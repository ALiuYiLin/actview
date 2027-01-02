import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { mergeConfig } from 'node/config'
import { resolveConfig } from 'node/config'
import type { MarkdownItAsync } from 'markdown-it-async'

describe('node/config', () => {
  test('merges markdown config hooks from extended configs', async () => {
    const calls: string[] = []
    const md = {} as MarkdownItAsync

    const merged = mergeConfig(
      {
        markdown: {
          lineNumbers: true,
          config() {
            calls.push('base')
          },
        },
      },
      {
        markdown: {
          attrs: {
            allowedAttributes: ['id'],
          },
          async config() {
            calls.push('extended')
          },
        },
      },
    )

    expect(merged.markdown?.lineNumbers).toBe(true)
    expect(merged.markdown?.attrs).toEqual({
      allowedAttributes: ['id'],
    })

    await merged.markdown?.config?.(md)

    expect(calls).toEqual(['base', 'extended'])
  })

  test('merges ActView compiler options generically', () => {
    const merged = mergeConfig(
      {
        actview: {
          development: false,
          babel: { include: [/src/] },
        },
      },
      {
        actview: {
          development: true,
        },
      },
    )

    expect(merged.actview?.development).toBe(true)
    expect(merged.actview?.babel).toEqual({ include: [/src/] })
  })

  test('rejects the removed Vue plugin option', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'vitepress-config-'))
    try {
      await mkdir(path.join(root, '.vitepress'), { recursive: true })
      await writeFile(
        path.join(root, '.vitepress', 'config.ts'),
        'export default { vue: {} }',
      )

      await expect(resolveConfig(root, 'build', 'production')).rejects.toThrow(
        /`vue` option is no longer supported/,
      )
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
