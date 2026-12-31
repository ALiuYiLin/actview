import {
  computed,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch
} from 'actview'

import type { Markmap as MarkmapInstance, ViewOptions } from '@markmap/view'
import type { Toolbar } from '@markmap/toolbar'

type ColorScheme = 'light' | 'dark'

/** 节点样式主题，与 markmap 内置主题一一对应。 */
export type MarkmapThemeName = 'classic' | 'cards' | 'minimal'
/** 节点排布形状，与 markmap 内置布局一一对应。 */
export type MarkmapLayoutName = 'tree' | 'two-sided' | 'org-chart'

export interface MarkmapProps {
  /** 插件写入的编码后 Markdown 大纲。 */
  code: string
  /** 画布高度，默认 420px。 */
  height?: number | string
  /** 是否显示缩放 / 级别 / 全屏工具栏与样式选择，默认 `true`。 */
  toolbar?: boolean
  /** 初始折叠层级；不传则全部展开。 */
  foldLevel?: number
  /** 供手写 JSX 使用的 kebab-case 别名。 */
  'fold-level'?: number
  /** 节点样式主题，默认 `classic`。 */
  theme?: MarkmapThemeName
  /** 节点排布形状，默认 `tree`。 */
  layout?: MarkmapLayoutName
}

interface RenderPresets {
  themes: Record<MarkmapThemeName, NonNullable<ViewOptions['theme']>>
  layouts: Record<MarkmapLayoutName, NonNullable<ViewOptions['layout']>>
}

const THEME_OPTIONS: readonly {
  value: MarkmapThemeName
  label: string
  title: string
}[] = [
  {
    value: 'classic',
    label: 'Classic',
    title: 'Classic 主题：下划线节点与彩色曲线'
  },
  {
    value: 'cards',
    label: 'Cards',
    title: 'Cards 主题：圆角卡片节点'
  },
  {
    value: 'minimal',
    label: 'Minimal',
    title: 'Minimal 主题：纯文本与细线'
  }
]

const LAYOUT_OPTIONS: readonly {
  value: MarkmapLayoutName
  label: string
  title: string
}[] = [
  {
    value: 'tree',
    label: 'Tree',
    title: 'Tree 布局：从左到右的经典树形'
  },
  {
    value: 'two-sided',
    label: 'Two-sided',
    title: 'Two-sided 布局：根节点居中，分支向两侧展开'
  },
  {
    value: 'org-chart',
    label: 'Org chart',
    title: 'Org chart 布局：自顶向下的组织图'
  }
]

const ICON_FULLSCREEN_ENTER = 'M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4'
const ICON_FULLSCREEN_EXIT = 'M6 2v4H2M10 2v4h4M14 10h-4v4M6 14v-4H2'
const SVG_NS = 'http://www.w3.org/2000/svg'

function safeDecode(value: string | undefined): string {
  if (!value) return ''

  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function currentTheme(): ColorScheme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function getProp<T>(
  props: Record<string, any>,
  camel: string,
  kebab = camel
): T | undefined {
  if (props[camel] !== undefined) return props[camel] as T
  if (props[kebab] !== undefined) return props[kebab] as T
  return undefined
}

function normalizeTheme(value: string | undefined): MarkmapThemeName {
  return THEME_OPTIONS.some((option) => option.value === value)
    ? (value as MarkmapThemeName)
    : 'classic'
}

function normalizeLayout(value: string | undefined): MarkmapLayoutName {
  return LAYOUT_OPTIONS.some((option) => option.value === value)
    ? (value as MarkmapLayoutName)
    : 'tree'
}

/**
 * `:::markmap` 对应的 ActView 组件：客户端异步加载 markmap，
 * 把 Markdown 大纲渲染成可缩放、可折叠的思维导图。
 *
 * 全屏通过 `position: fixed` 在当前 DOM 位置覆盖视口，而不是移动节点。
 * ActView 的 Teleport 没有 `disabled` 语义，移动节点会重建 SVG 并丢失
 * markmap 实例，因此保留同一 DOM 节点更可靠。
 */
export const Markmap = defineComponent(function Markmap(props: MarkmapProps) {
  const source = computed(() => safeDecode(props.code))
  const heightStyle = computed(() => {
    const height = getProp<number | string>(props, 'height') ?? 420
    return typeof height === 'number' ? `${height}px` : height
  })
  const showToolbar = computed(() => getProp<boolean>(props, 'toolbar') ?? true)
  const foldLevel = computed(() =>
    getProp<number>(props, 'foldLevel', 'fold-level')
  )
  const themeName = computed(() => normalizeTheme(props.theme))
  const layoutName = computed(() => normalizeLayout(props.layout))

  const svgRef = ref<SVGSVGElement | null>(null)
  const sectionRef = ref<HTMLElement | null>(null)
  const toolbarRef = ref<HTMLDivElement | null>(null)
  const colorScheme = ref<ColorScheme>('light')
  const ready = ref(false)
  const error = ref('')
  const isFullscreen = ref(false)
  const activeTheme = ref<MarkmapThemeName>(themeName.value)
  const activeLayout = ref<MarkmapLayoutName>(layoutName.value)

  let alive = false
  let buildToken = 0
  let instance: MarkmapInstance | undefined
  let controls: Toolbar | undefined
  let fullscreenButtonEl: HTMLButtonElement | undefined
  let presets: RenderPresets | undefined
  let observer: MutationObserver | undefined
  let stopWatch: (() => void) | undefined
  let stopPropsWatch: (() => void) | undefined
  let fitFrame = 0
  let opener: HTMLElement | null = null
  let lockedBodyOverflow: string | undefined

  const dispose = () => {
    controls?.destroy()
    controls = undefined
    fullscreenButtonEl = undefined
    instance?.destroy()
    instance = undefined
    presets = undefined
    toolbarRef.value?.replaceChildren()
    svgRef.value?.replaceChildren()
  }

  const updateFullscreenButton = () => {
    const button = fullscreenButtonEl
    if (!button) return
    const label = isFullscreen.value ? '退出全屏' : '全屏预览'
    button.title = label
    button.setAttribute('aria-label', label)
    button.setAttribute('aria-pressed', isFullscreen.value ? 'true' : 'false')
    button.disabled = !ready.value || !instance
    button
      .querySelector<SVGPathElement>('path')
      ?.setAttribute(
        'd',
        isFullscreen.value ? ICON_FULLSCREEN_EXIT : ICON_FULLSCREEN_ENTER
      )
  }

  const createFullscreenButton = (doc: Document): HTMLButtonElement => {
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'markmap-diagram__fullscreen'

    const svg = doc.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('viewBox', '0 0 16 16')
    svg.setAttribute('aria-hidden', 'true')
    svg.append(doc.createElementNS(SVG_NS, 'path'))
    button.append(svg)

    button.addEventListener('click', toggleFullscreen)
    fullscreenButtonEl = button
    updateFullscreenButton()
    return button
  }

  const build = async () => {
    const target = svgRef.value
    if (!target) return

    const token = ++buildToken
    error.value = ''
    ready.value = false
    dispose()

    try {
      const [{ parse }, { Markmap: MarkmapView }, render, toolbarModule] =
        await Promise.all([
          import('@markmap/parse'),
          import('@markmap/view'),
          import('@markmap/render'),
          showToolbar.value
            ? import('@markmap/toolbar')
            : Promise.resolve(undefined)
        ])

      if (!alive || token !== buildToken) return

      const svg = svgRef.value
      if (!svg) return

      presets = {
        themes: {
          classic: render.classicTheme,
          cards: render.cardsTheme,
          minimal: render.minimalTheme
        },
        layouts: {
          tree: render.treeLayout,
          'two-sided': render.twoSidedLayout,
          'org-chart': render.orgChartLayout
        }
      }

      const { root } = parse(source.value)
      instance = MarkmapView.create(svg, root, {
        colorScheme: colorScheme.value,
        theme: presets.themes[activeTheme.value],
        layout: presets.layouts[activeLayout.value],
        duration: 300,
        foldLevel: foldLevel.value
      })

      const toolbarRoot = toolbarRef.value
      if (toolbarModule && toolbarRoot) {
        controls = toolbarModule.createToolbar(instance, {
          items: ['zoom-in', 'zoom-out', 'fit', 'expand-all', 'fold-level']
        })
        controls.element.append(
          createFullscreenButton(instance.element.ownerDocument)
        )
        toolbarRoot.replaceChildren(controls.element)
      }

      requestAnimationFrame(() => {
        if (!alive || token !== buildToken) return
        instance?.fit()
        ready.value = true
        updateFullscreenButton()
      })
    } catch (reason) {
      if (alive && token === buildToken) {
        error.value = String(reason)
        ready.value = false
      }
    }
  }

  const applyAppearance = (
    nextTheme: MarkmapThemeName = activeTheme.value,
    nextLayout: MarkmapLayoutName = activeLayout.value
  ) => {
    if (
      nextTheme === activeTheme.value &&
      nextLayout === activeLayout.value
    ) {
      return
    }

    activeTheme.value = nextTheme
    activeLayout.value = nextLayout

    const mm = instance
    const current = presets
    if (!mm || !current || !ready.value) return

    mm.setOptions({
      ...mm.options,
      colorScheme: colorScheme.value,
      theme: current.themes[nextTheme],
      layout: current.layouts[nextLayout]
    })

    requestAnimationFrame(() => {
      if (alive && instance === mm) mm.fit()
    })
  }

  const scheduleFit = () => {
    if (typeof requestAnimationFrame === 'undefined') return
    cancelAnimationFrame(fitFrame)
    fitFrame = requestAnimationFrame(() => {
      fitFrame = 0
      if (alive) instance?.fit()
    })
  }

  const lockBodyScroll = () => {
    if (typeof document === 'undefined' || lockedBodyOverflow !== undefined) {
      return
    }
    lockedBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }

  const unlockBodyScroll = () => {
    if (typeof document === 'undefined' || lockedBodyOverflow === undefined) {
      return
    }
    document.body.style.overflow = lockedBodyOverflow
    lockedBodyOverflow = undefined
  }

  const handleKeydown = (event: KeyboardEvent) => {
    if (!isFullscreen.value) return

    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      exitFullscreen()
      return
    }

    if (event.key !== 'Tab') return

    const root = sectionRef.value
    if (!root) return

    const focusable = Array.from(
      root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), select:not([disabled])'
      )
    ).filter((el) => el.getClientRects().length > 0)

    if (!focusable.length) {
      event.preventDefault()
      root.focus({ preventScroll: true })
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement

    if (active === root || !root.contains(active)) {
      event.preventDefault()
      ;(event.shiftKey ? last : first).focus({ preventScroll: true })
    } else if (event.shiftKey && active === first) {
      event.preventDefault()
      last.focus({ preventScroll: true })
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus({ preventScroll: true })
    }
  }

  const enterFullscreen = () => {
    if (typeof document === 'undefined' || isFullscreen.value) return

    opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    isFullscreen.value = true
    updateFullscreenButton()
    lockBodyScroll()
    document.addEventListener('keydown', handleKeydown, true)

    void nextTick(() => {
      if (!isFullscreen.value) return
      sectionRef.value?.focus({ preventScroll: true })
      scheduleFit()
    })
  }

  const exitFullscreen = () => {
    if (!isFullscreen.value) return

    isFullscreen.value = false
    updateFullscreenButton()
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', handleKeydown, true)
    }
    unlockBodyScroll()

    const target =
      opener && opener.isConnected
        ? opener
        : (sectionRef.value?.querySelector<HTMLElement>(
            '.markmap-diagram__fullscreen'
          ) ?? null)
    opener = null

    void nextTick(() => {
      if (isFullscreen.value) return
      scheduleFit()
      target?.focus({ preventScroll: true })
    })
  }

  const toggleFullscreen = () => {
    if (isFullscreen.value) exitFullscreen()
    else enterFullscreen()
  }

  onMounted(() => {
    alive = true
    colorScheme.value = currentTheme()

    if (typeof document !== 'undefined') {
      observer = new MutationObserver(() => {
        colorScheme.value = currentTheme()
      })
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
      })
    }

    void build()

    stopWatch = watch(
      [source, colorScheme, showToolbar, foldLevel],
      () => {
        if (!showToolbar.value && isFullscreen.value) exitFullscreen()
        void build()
      }
    )

    stopPropsWatch = watch([themeName, layoutName], ([theme, layout]) => {
      activeTheme.value = theme!
      activeLayout.value = layout!
      void build()
    })
  })

  onBeforeUnmount(() => {
    alive = false
    buildToken++
    stopWatch?.()
    stopWatch = undefined
    stopPropsWatch?.()
    stopPropsWatch = undefined
    observer?.disconnect()
    observer = undefined
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', handleKeydown, true)
    }
    unlockBodyScroll()
    if (typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(fitFrame)
    }
    dispose()
  })

  const renderAppearance = () => {
    if (!showToolbar.value) return null

    const disabled = !ready.value
    const group = (
      ariaLabel: string,
      label: string,
      options: readonly {
        value: string
        label: string
        title: string
      }[],
      isActive: (value: string) => boolean,
      onSelect: (value: string) => void
    ) => (
      <div
        class="markmap-diagram__appearance-group"
        role="group"
        aria-label={ariaLabel}
      >
        <span
          class="markmap-diagram__appearance-label"
          aria-hidden="true"
        >
          {label}
        </span>
        {options.map((option) => {
          const active = isActive(option.value)
          return (
            <button
              type="button"
              class={active ? 'is-active' : undefined}
              title={option.title}
              aria-pressed={active ? 'true' : 'false'}
              disabled={disabled}
              onClick={() => onSelect(option.value)}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    )

    return (
      <div class="markmap-diagram__appearance">
        {group(
          '节点主题',
          '主题',
          THEME_OPTIONS,
          (value) => activeTheme.value === value,
          (value) => applyAppearance(value as MarkmapThemeName)
        )}
        {group(
          '节点形状',
          '形状',
          LAYOUT_OPTIONS,
          (value) => activeLayout.value === value,
          (value) => applyAppearance(undefined, value as MarkmapLayoutName)
        )}
      </div>
    )
  }

  return () => {
    const fullscreen = isFullscreen.value

    return (
      <section
        ref={sectionRef}
        class={`markmap-diagram${fullscreen ? ' markmap-diagram--fullscreen' : ''}`}
        role={fullscreen ? 'dialog' : undefined}
        aria-modal={fullscreen ? 'true' : undefined}
        aria-label={
          fullscreen ? 'Markmap 思维导图全屏预览' : 'Markmap 思维导图'
        }
        tabindex={fullscreen ? -1 : undefined}
      >
        <div
          class="markmap-diagram__stage"
          style={{ height: fullscreen ? '100%' : heightStyle.value }}
        >
          <svg
            {...({ ref: svgRef } as any)}
            class="markmap-diagram__svg"
            role="img"
            aria-label="Markmap 思维导图"
          />

          {renderAppearance()}

          {showToolbar.value ? (
            <div
              ref={toolbarRef}
              class="markmap-diagram__toolbar"
            />
          ) : null}

          {!ready.value && !error.value ? (
            <pre class="markmap-diagram__fallback">
              <code>{source.value}</code>
            </pre>
          ) : null}

          {error.value ? (
            <pre class="markmap-diagram__error">{error.value}</pre>
          ) : null}
        </div>
      </section>
    )
  }
})
