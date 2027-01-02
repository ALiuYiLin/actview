export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined'
}

export function getActiveElement(doc: Document = document): Element | null {
  let active = doc.activeElement
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement
  }
  return active
}

export function containsTarget(
  container: Element | null | undefined,
  target: EventTarget | null,
): boolean {
  return !!container && target instanceof Node && container.contains(target)
}

export function focusElement(
  element: HTMLElement | Element | null | undefined,
  options: { preventScroll?: boolean; select?: boolean } = {},
): void {
  if (!element || !(element as HTMLElement).focus) return
  try {
    ;(element as HTMLElement).focus({
      preventScroll: options.preventScroll ?? true,
    })
  } catch {
    ;(element as HTMLElement).focus()
  }
  if (options.select && element instanceof HTMLInputElement) {
    try {
      element.select()
    } catch {
      // Some input types do not support selection.
    }
  }
}

function viewFor(node: Element): Window | null {
  return (
    node.ownerDocument?.defaultView ??
    (typeof window !== 'undefined' ? window : null)
  )
}

export function isHidden(node: HTMLElement, upTo?: HTMLElement): boolean {
  const view = viewFor(node)
  if (!view) return false
  if (view.getComputedStyle(node).visibility === 'hidden') return true
  let current: HTMLElement | null = node
  while (current) {
    if (upTo !== undefined && current === upTo) return false
    if (view.getComputedStyle(current).display === 'none') return true
    current = current.parentElement
  }
  return false
}

function isDisabled(node: HTMLElement): boolean {
  if ((node as HTMLButtonElement).disabled) return true
  try {
    return node.matches(':disabled')
  } catch {
    return false
  }
}

/**
 * A small, ActView-native tabbable finder. It intentionally mirrors the
 * behavior that overlay focus management needs instead of porting VueUse.
 */
export function getTabbableCandidates(container: HTMLElement): HTMLElement[] {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('*'))
  const candidates = nodes.filter((node) => {
    if (node.closest('[inert]')) return false
    if (node.hidden) return false
    if (node instanceof HTMLInputElement && node.type === 'hidden') return false
    if (isDisabled(node)) return false
    return node.tabIndex >= 0
  })
  return candidates.sort((a, b) => {
    if (a.tabIndex === b.tabIndex) return 0
    if (a.tabIndex === 0) return 1
    if (b.tabIndex === 0) return -1
    return a.tabIndex - b.tabIndex
  })
}

export function getVisibleTabbables(container: HTMLElement): HTMLElement[] {
  return getTabbableCandidates(container).filter(
    (node) => !isHidden(node, container),
  )
}

export function focusFirst(
  container: HTMLElement,
  options: { preventScroll?: boolean } = {},
): void {
  const candidates = getVisibleTabbables(container)
  if (candidates.length > 0) {
    focusElement(candidates[0], options)
    return
  }
  focusElement(container, options)
}

export function createCancelableEvent(name: string): Event {
  if (typeof Event !== 'undefined') {
    return new Event(name, { cancelable: true })
  }
  const fallback: {
    type: string
    defaultPrevented: boolean
    preventDefault: () => void
  } = {
    type: name,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true
    },
  }
  return fallback as unknown as Event
}

export type CloseReason = 'trigger' | 'escape' | 'outside' | 'programmatic'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function waitForAnimations(
  element: Element | null | undefined,
): Promise<void> {
  if (!element || typeof (element as any).getAnimations !== 'function') return
  const animations = (element as any).getAnimations() as Array<{
    finished?: Promise<unknown>
    playState?: string
  }>
  if (!animations || animations.length === 0) return

  const running = animations.filter(
    (animation) => animation.playState !== 'finished',
  )
  if (running.length === 0) return

  // Web Animations promises may reject if an animation is cancelled. A cancelled
  // exit is a completed exit for our purposes; a reopen invalidates the caller's
  // generation token separately.
  await Promise.all(
    running.map((animation) =>
      animation.finished
        ? Promise.race([
            animation.finished.catch(() => undefined),
            delay(60_000),
          ])
        : Promise.resolve(),
    ),
  )
}
