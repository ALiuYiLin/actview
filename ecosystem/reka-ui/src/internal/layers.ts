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
    state.previousOverflow = body.style.overflow
    body.style.overflow = 'hidden'
  }
  state.scrollCount++
  return makeReleaser(() => {
    state.scrollCount--
    if (state.scrollCount <= 0) {
      state.scrollCount = 0
      body.style.overflow = state.previousOverflow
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
