import type { MarkdownItAsync } from 'markdown-it-async'
import container from 'markdown-it-container'
import type { RenderRule } from 'markdown-it/lib/renderer.mjs'
import type Token from 'markdown-it/lib/token.mjs'
import type { MarkdownEnv } from '../../shared'
import { extractTitle } from './preWrapper'

const containerLabels = [
  ['tip', 'tipLabel', 'TIP'],
  ['info', 'infoLabel', 'INFO'],
  ['warning', 'warningLabel', 'WARNING'],
  ['danger', 'dangerLabel', 'DANGER'],
  ['details', 'detailsLabel', 'Details'],
  ['note', 'noteLabel', 'NOTE'],
  ['important', 'importantLabel', 'IMPORTANT'],
  ['caution', 'cautionLabel', 'CAUTION'],
] as const

const RESERVED_CONTAINER_NAMES = new Set([
  'v-pre',
  'raw',
  'code-group',
  'actview',
])

/**
 * Resolve built-in and user-defined container titles once. Both the block
 * container renderer and GitHub-style alerts consume this map, so a custom
 * container participates in both syntaxes with the same title.
 */
export function resolveContainerTitles(
  options?: ContainerOptions,
): Record<string, string> {
  const titles: Record<string, string> = {}
  for (const [name, key, defaultTitle] of containerLabels) {
    titles[name] = options?.[key] || defaultTitle
  }
  for (const [name, title] of Object.entries(options?.customContainers ?? {})) {
    if (!/^[a-z0-9_-]+$/.test(name) || RESERVED_CONTAINER_NAMES.has(name)) {
      throw new Error(
        `Invalid custom container name: "${name}". Names must be lowercase ` +
          `([a-z0-9_-]) and cannot be "v-pre", "raw", "code-group", or "actview".`,
      )
    }
    titles[name] = title
  }
  return titles
}

export const containerPlugin = (
  md: MarkdownItAsync,
  options?: ContainerOptions,
) => {
  const register = md as any
  register
    // explicitly escape Vue syntax
    .use(container, 'v-pre', {
      render: (tokens: Token[], idx: number) =>
        tokens[idx].nesting === 1 ? `<div v-pre>\n` : `</div>\n`,
    })
    .use(container, 'raw', {
      render: (tokens: Token[], idx: number) =>
        tokens[idx].nesting === 1 ? `<div class="vp-raw">\n` : `</div>\n`,
    })
    .use(...createCodeGroup(md))

  const titles = resolveContainerTitles(options)
  for (const [name, defaultTitle] of Object.entries(titles)) {
    register.use(...createContainer(name, defaultTitle, md))
  }
}

type ContainerArgs = [typeof container, string, { render: RenderRule }]

function createContainer(
  klass: string,
  defaultTitle: string,
  md: MarkdownItAsync,
): ContainerArgs {
  return [
    container,
    klass,
    {
      render(tokens, idx, _options, env: MarkdownEnv & { references?: any }) {
        const token = tokens[idx]
        if (token.nesting === 1) {
          // `{no-title}` renders a title-less container. `details` always
          // needs a <summary>, so the marker is ignored there but removed from
          // the rendered attributes in either case.
          const noTitle =
            attrPop(token, 'no-title') === '' && klass !== 'details'
          token.attrJoin('class', `${klass} custom-block`)
          const attrs = md.renderer.renderAttrs(token).trim()
          if (noTitle) return `<div ${attrs}>\n`
          const info = token.info.trim().slice(klass.length).trim()
          const title = md.renderInline(info || defaultTitle, {
            references: env.references,
          })
          const titleClass =
            'custom-block-title' + (info ? '' : ' custom-block-title-default')
          if (klass === 'details')
            return `<details ${attrs}><summary>${title}</summary>\n`
          return `<div ${attrs}><p class="${titleClass}">${title}</p>\n`
        } else return klass === 'details' ? `</details>\n` : `</div>\n`
      },
    },
  ]
}

function attrPop(token: Token, name: string): string | null {
  const idx = token.attrIndex(name)
  if (idx < 0) return null
  return token.attrs!.splice(idx, 1)[0][1]
}

function createCodeGroup(md: MarkdownItAsync): ContainerArgs {
  return [
    container,
    'code-group',
    {
      render(tokens, idx) {
        if (tokens[idx].nesting === 1) {
          let tabs = ''
          let checked = 'checked'

          for (
            let i = idx + 1;
            !(
              tokens[i].nesting === -1 &&
              tokens[i].type === 'container_code-group_close'
            );
            ++i
          ) {
            const isHtml = tokens[i].type === 'html_block'

            if (
              (tokens[i].type === 'fence' && tokens[i].tag === 'code') ||
              isHtml
            ) {
              const title = extractTitle(
                isHtml ? tokens[i].content : tokens[i].info,
                isHtml,
              )

              if (title) {
                tabs += `<input type="radio" name="group-${idx}" id="tab-${i}" ${checked}><label data-title="${md.utils.escapeHtml(title)}" for="tab-${i}">${title}</label>`

                if (checked && !isHtml) tokens[i].info += ' active'
                checked = ''
              }
            }
          }

          return `<div class="vp-code-group"><div class="tabs">${tabs}</div><div class="blocks">\n`
        }
        return `</div></div>\n`
      },
    },
  ]
}

export interface ContainerOptions {
  infoLabel?: string
  noteLabel?: string
  tipLabel?: string
  warningLabel?: string
  dangerLabel?: string
  detailsLabel?: string
  importantLabel?: string
  cautionLabel?: string
  /**
   * Additional user-defined containers, mapping container name to the default
   * title. Registered names also work in GitHub-style alert blockquotes.
   * Names must be lowercase `[a-z0-9_-]` and cannot be `v-pre`, `raw`,
   * `code-group`, or `actview`.
   */
  customContainers?: Record<string, string>
}
