export interface ActiveLayer {
  isTop(): boolean
  release(): void
}

interface LayerRecord {
  token: symbol
  doc: Document
}

const layers: LayerRecord[] = []

/** Register a dismissable layer in its document's stack. */
export function registerLayer(ownerDocument: Document): ActiveLayer {
  const token = Symbol('reka-layer')
  const record = { token, doc: ownerDocument }
  layers.push(record)
  return {
    isTop() {
      for (let index = layers.length - 1; index >= 0; index--) {
        if (layers[index].doc === ownerDocument)
          return layers[index].token === token
      }
      return false
    },
    release() {
      const index = layers.indexOf(record)
      if (index >= 0) layers.splice(index, 1)
    },
  }
}

interface DocLocks {
  scrollCount: number
  pointerCount: number
  previousOverflow: string
  previousPaddingRight: string
  previousScrollbarWidth: string
  previousScrollbarWidthPriority: string
  previousRootScrollbarGutter: string
  previousRootScrollbarGutterPriority: string
  gutterChanged: boolean
  scrollbarWidthVarApplied: boolean
  scrollbarWidthApplied: boolean
  previousPointerEvents: string
}

const locks = new WeakMap<Document, DocLocks>()

function lockState(doc: Document): DocLocks {
  let state = locks.get(doc)
  if (!state) {
    state = {
      scrollCount: 0,
      pointerCount: 0,
      previousOverflow: '',
      previousPaddingRight: '',
      previousScrollbarWidth: '',
      previousScrollbarWidthPriority: '',
      previousRootScrollbarGutter: '',
      previousRootScrollbarGutterPriority: '',
      gutterChanged: false,
      scrollbarWidthVarApplied: false,
      scrollbarWidthApplied: false,
      previousPointerEvents: '',
    }
    locks.set(doc, state)
  }
  return state
}

function makeReleaser(release: () => void): () => void {
  let released = false
  return () => {
    if (released) return
    released = true
    release()
  }
}

export function acquireBodyScrollLock(doc: Document | undefined): () => void {
  const body = doc?.body
  if (!doc || !body) return () => {}
  const state = lockState(doc)
  if (state.scrollCount === 0) {
    const view = doc.defaultView
    const root = doc.documentElement
    // Measure before hiding overflow, while the scrollbar (if any) still
    // occupies layout space. Overlay scrollbars and layout-less environments
    // report 0 and need no compensation.
    const innerWidth = view?.innerWidth
    const clientWidth = root?.clientWidth
    const scrollbarWidth =
      typeof innerWidth === 'number' &&
      typeof clientWidth === 'number' &&
      Number.isFinite(innerWidth) &&
      Number.isFinite(clientWidth) &&
      clientWidth > 0
        ? Math.max(0, innerWidth - clientWidth)
        : 0

    state.previousOverflow = body.style.overflow
    state.previousPaddingRight = body.style.paddingRight
    state.previousScrollbarWidth =
      root?.style.getPropertyValue('--scrollbar-width') ?? ''
    state.previousScrollbarWidthPriority =
      root?.style.getPropertyPriority('--scrollbar-width') ?? ''
    state.previousRootScrollbarGutter =
      root?.style.getPropertyValue('scrollbar-gutter') ?? ''
    state.previousRootScrollbarGutterPriority =
      root?.style.getPropertyPriority('scrollbar-gutter') ?? ''
    state.gutterChanged = false
    state.scrollbarWidthVarApplied = false
    state.scrollbarWidthApplied = false
    const bodyClientWidthBefore = body.clientWidth

    // Prefer reserving the scrollbar gutter. Unlike padding on the body, this
    // keeps the viewport's client width unchanged, so `position: fixed`
    // layouts that measure against the viewport (for example a VitePress
    // sidebar) do not shift when the scrollbar disappears.
    if (scrollbarWidth > 0 && root && view) {
      const computedGutter =
        view.getComputedStyle(root).getPropertyValue('scrollbar-gutter') ?? ''
      if (!computedGutter.includes('stable')) {
        root.style.setProperty('scrollbar-gutter', 'stable')
        state.gutterChanged = true
      }
    }
    body.style.overflow = 'hidden'

    if (scrollbarWidth > 0 && root && view) {
      // With a reserved gutter the root's reported clientWidth can still grow
      // (for example in VitePress), while the body keeps its content width.
      // Only fall back when the body itself actually grew.
      if (body.clientWidth > bodyClientWidthBefore) {
        // The engine ignored `scrollbar-gutter`; fall back to compensating the
        // body so in-flow content still keeps its width.
        if (state.gutterChanged) {
          if (state.previousRootScrollbarGutter) {
            root.style.setProperty(
              'scrollbar-gutter',
              state.previousRootScrollbarGutter,
              state.previousRootScrollbarGutterPriority,
            )
          } else {
            root.style.removeProperty('scrollbar-gutter')
          }
          state.gutterChanged = false
        }
        const computedPadding = view.getComputedStyle(body).paddingRight ?? ''
        const existingPadding = Number.parseFloat(computedPadding)
        body.style.paddingRight = `${
          (Number.isFinite(existingPadding) ? existingPadding : 0) +
          scrollbarWidth
        }px`
        state.scrollbarWidthApplied = true
      }
      root.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`)
      state.scrollbarWidthVarApplied = true
    }
  }
  state.scrollCount++
  return makeReleaser(() => {
    state.scrollCount--
    if (state.scrollCount <= 0) {
      state.scrollCount = 0
      body.style.overflow = state.previousOverflow
      const root = doc.documentElement
      if (state.gutterChanged) {
        if (state.previousRootScrollbarGutter) {
          root.style.setProperty(
            'scrollbar-gutter',
            state.previousRootScrollbarGutter,
            state.previousRootScrollbarGutterPriority,
          )
        } else {
          root.style.removeProperty('scrollbar-gutter')
        }
        state.gutterChanged = false
      }
      if (state.scrollbarWidthApplied) {
        body.style.paddingRight = state.previousPaddingRight
        state.scrollbarWidthApplied = false
      }
      if (state.scrollbarWidthVarApplied) {
        if (state.previousScrollbarWidth) {
          root.style.setProperty(
            '--scrollbar-width',
            state.previousScrollbarWidth,
            state.previousScrollbarWidthPriority,
          )
        } else {
          root.style.removeProperty('--scrollbar-width')
        }
        state.scrollbarWidthVarApplied = false
      }
    }
  })
}

export function acquireBodyPointerEventsLock(
  doc: Document | undefined,
): () => void {
  const body = doc?.body
  if (!doc || !body) return () => {}
  const state = lockState(doc)
  if (state.pointerCount === 0) {
    state.previousPointerEvents = body.style.pointerEvents
    body.style.pointerEvents = 'none'
  }
  state.pointerCount++
  return makeReleaser(() => {
    state.pointerCount--
    if (state.pointerCount <= 0) {
      state.pointerCount = 0
      body.style.pointerEvents = state.previousPointerEvents
    }
  })
}
