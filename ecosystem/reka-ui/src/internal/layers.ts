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
        if (layers[index].doc === ownerDocument) return layers[index].token === token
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
    state.scrollbarWidthApplied = scrollbarWidth > 0

    if (state.scrollbarWidthApplied) {
      const computedPadding = view?.getComputedStyle(body).paddingRight ?? ''
      const existingPadding = Number.parseFloat(computedPadding)
      body.style.paddingRight = `${
        (Number.isFinite(existingPadding) ? existingPadding : 0) +
        scrollbarWidth
      }px`
      root?.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`)
    }
    body.style.overflow = 'hidden'
  }
  state.scrollCount++
  return makeReleaser(() => {
    state.scrollCount--
    if (state.scrollCount <= 0) {
      state.scrollCount = 0
      body.style.overflow = state.previousOverflow
      if (state.scrollbarWidthApplied) {
        body.style.paddingRight = state.previousPaddingRight
        const root = doc.documentElement
        if (state.previousScrollbarWidth) {
          root.style.setProperty(
            '--scrollbar-width',
            state.previousScrollbarWidth,
            state.previousScrollbarWidthPriority,
          )
        } else {
          root.style.removeProperty('--scrollbar-width')
        }
        state.scrollbarWidthApplied = false
      }
    }
  })
}

export function acquireBodyPointerEventsLock(doc: Document | undefined): () => void {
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
