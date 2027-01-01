import { ref, watch } from 'actview'
import type { Ref } from 'actview'
import { getActiveElement } from './dom'
import { containsTarget } from './dom'
import {
  acquireBodyPointerEventsLock,
  registerLayer,
} from './layers'
import type { ActiveLayer } from './layers'

export type DismissReason = 'escape' | 'pointerdown' | 'focus'

export interface UseDismissableLayerOptions {
  element: Ref<HTMLElement | null>
  present: () => boolean
  onDismiss?: (reason: DismissReason) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: PointerEvent) => void
  onFocusOutside?: (event: FocusEvent) => void
  onInteractOutside?: (event: PointerEvent | FocusEvent) => void
  /** Lock the page's pointer events while the layer is present. */
  disableOutsidePointerEvents?: () => boolean
  /** Let a trigger (or custom anchor) participate in the interaction without dismissing. */
  isPointerDownIgnored?: (event: PointerEvent) => boolean
  isFocusOutsideIgnored?: (event: FocusEvent) => boolean
  /** Opt in to focus-outside dismissal; dialogs generally should not. */
  trackFocusOutside?: () => boolean
}

/**
 * Shared outside-interaction and Escape handling. It uses the same layer stack
 * as DialogContent, so nested dialogs and overlays only let the topmost layer
 * dismiss.
 */
export function useDismissableLayer(options: UseDismissableLayerOptions) {
  const layerHandle = ref<ActiveLayer | null>(null)

  const isTop = (): boolean =>
    layerHandle.value
      ? layerHandle.value.isTop()
      : options.present()

  watch(
    [options.element, options.present],
    ([element, present], _old, onCleanup) => {
      if (!element || !present) {
        layerHandle.value = null
        return
      }
      const handle = registerLayer(element.ownerDocument)
      layerHandle.value = handle
      onCleanup(() => {
        handle.release()
        if (layerHandle.value === handle) layerHandle.value = null
      })
    },
    { immediate: true, flush: 'post' },
  )

  watch(
    [
      options.element,
      options.present,
      () => options.disableOutsidePointerEvents?.() === true,
    ],
    ([element, present, disabled], _old, onCleanup) => {
      if (!element || !present || !disabled) return
      onCleanup(acquireBodyPointerEventsLock(element.ownerDocument))
    },
    { immediate: true, flush: 'post' },
  )

  watch(
    [
      options.element,
      options.present,
      () => options.trackFocusOutside?.() === true,
    ],
    ([element, present, trackFocus], _old, onCleanup) => {
      if (!element || !present) return
      const doc = element.ownerDocument

      const onPointerDown = (event: PointerEvent): void => {
        if (!options.present() || !isTop()) return
        if (containsTarget(element, event.target)) return
        if (options.isPointerDownIgnored?.(event)) return
        options.onPointerDownOutside?.(event)
        options.onInteractOutside?.(event)
        if (event.defaultPrevented) return
        options.onDismiss?.('pointerdown')
      }
      const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key !== 'Escape' || event.isComposing) return
        if (!options.present() || !isTop()) return
        options.onEscapeKeyDown?.(event)
        if (event.defaultPrevented) return
        event.preventDefault()
        options.onDismiss?.('escape')
      }
      const onFocusIn = (event: FocusEvent): void => {
        if (!trackFocus || !options.present() || !isTop()) return
        const target = event.target as Node | null
        if (target && element.contains(target)) return
        if (options.isFocusOutsideIgnored?.(event)) return
        options.onFocusOutside?.(event)
        options.onInteractOutside?.(event)
        if (event.defaultPrevented) return
        options.onDismiss?.('focus')
      }

      doc.addEventListener('pointerdown', onPointerDown, true)
      doc.addEventListener('keydown', onKeyDown)
      if (trackFocus) doc.addEventListener('focusin', onFocusIn)
      onCleanup(() => {
        doc.removeEventListener('pointerdown', onPointerDown, true)
        doc.removeEventListener('keydown', onKeyDown)
        doc.removeEventListener('focusin', onFocusIn)
      })
    },
    { immediate: true, flush: 'post' },
  )

  return {
    layerHandle,
    isTop,
    isPointerDownInside: (event: PointerEvent): boolean =>
      options.element.value
        ? containsTarget(options.element.value, event.target)
        : false,
    isFocusInside: (): boolean => {
      const element = options.element.value
      if (!element) return false
      const active = getActiveElement(element.ownerDocument)
      return !!active && element.contains(active)
    },
  }
}
