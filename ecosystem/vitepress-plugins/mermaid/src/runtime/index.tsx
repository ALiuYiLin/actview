import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  Teleport,
  watch,
} from 'actview'

type MermaidTheme = 'default' | 'dark'

export interface MermaidProps {
  /** 插件写入的编码后 mermaid 源码。 */
  code: string
}

let renderCounter = 0

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function safeDecode(value: string | undefined): string {
  if (!value) return ''

  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function currentTheme(): MermaidTheme {
  if (typeof document === 'undefined') return 'default'
  return document.documentElement.classList.contains('dark')
    ? 'dark'
    : 'default'
}

/**
 * `:::mermaid` 对应的 ActView 组件：客户端异步加载 mermaid 渲染 SVG，
 * 支持 Ctrl/Cmd + 滚轮缩放、拖动平移、全屏与主题跟随。
 */
export const Mermaid = defineComponent(function Mermaid(props: MermaidProps) {
  const source = computed(() => safeDecode(props.code))
  const svg = ref('')
  const error = ref('')
  const theme = ref<MermaidTheme>('default')
  const scale = ref(1)
  const offset = ref({ x: 0, y: 0 })
  const dragging = ref(false)
  const fullscreen = ref(false)

  let alive = false
  let renderToken = 0
  let observer: MutationObserver | undefined
  let stopWatch: (() => void) | undefined
  let unlockedOverflow: string | undefined
  let dragStart: {
    startX: number
    startY: number
    originX: number
    originY: number
  } | null = null

  const runRender = async () => {
    const text = source.value
    if (!text) return

    const token = ++renderToken
    const id = ++renderCounter
    error.value = ''

    try {
      const { default: mermaid } = await import('mermaid')

      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'loose',
        theme: theme.value,
        fontFamily: 'inherit',
      })

      const { svg: rendered } = await mermaid.render(
        `vitepress-mermaid-${id}`,
        text,
      )

      if (alive && token === renderToken) svg.value = rendered
    } catch (reason) {
      if (alive && token === renderToken) {
        svg.value = ''
        error.value = String(reason)
      }
    }
  }

  const reset = () => {
    scale.value = 1
    offset.value = { x: 0, y: 0 }
  }

  const onWheel = (event: WheelEvent) => {
    if (!event.ctrlKey && !event.metaKey) return

    event.preventDefault()

    const stage = event.currentTarget as HTMLElement
    const rect = stage.getBoundingClientRect()
    const pointerX = event.clientX - rect.left - rect.width / 2
    const pointerY = event.clientY - rect.top - rect.height / 2
    const previousScale = scale.value
    const previousOffset = offset.value
    const nextScale = clamp(
      previousScale * (event.deltaY < 0 ? 1.1 : 0.9),
      0.4,
      5,
    )
    const ratio = nextScale / previousScale

    scale.value = nextScale
    offset.value = {
      x: pointerX - (pointerX - previousOffset.x) * ratio,
      y: pointerY - (pointerY - previousOffset.y) * ratio,
    }
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return

    dragStart = {
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.value.x,
      originY: offset.value.y,
    }
    dragging.value = true

    try {
      ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    } catch {
      /* 某些环境不支持指针捕获 */
    }
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!dragStart) return

    offset.value = {
      x: dragStart.originX + event.clientX - dragStart.startX,
      y: dragStart.originY + event.clientY - dragStart.startY,
    }
  }

  const endDrag = (event: PointerEvent) => {
    dragStart = null
    dragging.value = false

    const target = event.currentTarget as HTMLElement
    try {
      if (target.hasPointerCapture(event.pointerId)) {
        target.releasePointerCapture(event.pointerId)
      }
    } catch {
      /* ignore */
    }
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && fullscreen.value) fullscreen.value = false
  }

  const lockBody = () => {
    if (typeof document === 'undefined' || unlockedOverflow !== undefined)
      return
    unlockedOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.body.classList.add('mermaid-fullscreen-open')
  }

  const unlockBody = () => {
    if (typeof document === 'undefined' || unlockedOverflow === undefined)
      return
    document.body.style.overflow = unlockedOverflow
    unlockedOverflow = undefined
    document.body.classList.remove('mermaid-fullscreen-open')
  }

  watch(fullscreen, (open) => {
    if (open) lockBody()
    else unlockBody()
  })

  onMounted(() => {
    alive = true
    theme.value = currentTheme()

    if (typeof document !== 'undefined') {
      observer = new MutationObserver(() => {
        theme.value = currentTheme()
      })
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      })
      document.addEventListener('keydown', onKeydown)
    }

    stopWatch = watch([source, theme], () => {
      void runRender()
    })
    void runRender()
  })

  onBeforeUnmount(() => {
    alive = false
    renderToken++
    stopWatch?.()
    stopWatch = undefined
    observer?.disconnect()
    observer = undefined
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', onKeydown)
    }
    unlockBody()
  })

  const renderStage = (isFullscreen = false) => (
    <div
      class={`mermaid-diagram__stage${dragging.value ? ' is-dragging' : ''}`}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      {...({ onpointercancel: endDrag } as any)}
    >
      {svg.value ? (
        <div
          class="mermaid-diagram__zoom"
          style={{
            transform: `translate(${offset.value.x}px, ${offset.value.y}px) scale(${scale.value})`,
          }}
          dangerouslySetInnerHTML={{ __html: svg.value }}
        />
      ) : error.value ? (
        <pre class="mermaid-diagram__error">{error.value}</pre>
      ) : (
        <pre class="mermaid-diagram__fallback">
          <code>{source.value}</code>
        </pre>
      )}
      {isFullscreen ? (
        <div class="mermaid-fullscreen__hint">
          Ctrl+滚轮缩放 · 拖动平移 · Esc 关闭
        </div>
      ) : null}
    </div>
  )

  return () => (
    <>
      <section class="mermaid-diagram">
        <div class="mermaid-diagram__toolbar">
          <span class="mermaid-diagram__hint">Ctrl+滚轮缩放 · 拖动平移</span>
          <div class="mermaid-diagram__actions">
            <button
              type="button"
              class="mermaid-diagram__action"
              title="重置缩放与位置"
              onClick={reset}
            >
              重置
            </button>
            <button
              type="button"
              class="mermaid-diagram__action"
              title="全屏查看"
              onClick={() => {
                fullscreen.value = true
              }}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                {...({
                  'stroke-width': '1.8',
                  'stroke-linecap': 'round',
                  'stroke-linejoin': 'round',
                } as any)}
                aria-hidden="true"
              >
                <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
              </svg>
              全屏
            </button>
          </div>
        </div>

        {fullscreen.value ? null : renderStage(false)}
      </section>

      {fullscreen.value && typeof document !== 'undefined' ? (
        <Teleport to="body">
          <div
            class="mermaid-fullscreen"
            role="dialog"
            aria-modal="true"
            aria-label="Mermaid 图表全屏预览"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                fullscreen.value = false
              }
            }}
          >
            <div class="mermaid-fullscreen__panel">
              <button
                type="button"
                class="mermaid-fullscreen__close"
                title="关闭全屏"
                aria-label="关闭全屏"
                onClick={() => {
                  fullscreen.value = false
                }}
              >
                ×
              </button>
              {renderStage(true)}
            </div>
          </div>
        </Teleport>
      ) : null}
    </>
  )
})
