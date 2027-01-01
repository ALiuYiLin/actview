import { computed, defineComponent } from 'actview'
import type { ReferenceElement } from '@floating-ui/dom'
import { PopperContent, PopperRoot } from '../internal/popper'
import type { PopperContentProps } from '../internal/popper'
import { ToastPositionerContext } from './context'
import type { ToastObject } from './createToastManager'

export interface ToastPositionerProps extends Omit<PopperContentProps, 'reference'> {
  /** The toast to position. Its `positionerProps` are used for any prop that is not set. */
  toast: ToastObject
  /** The element to position the toast against. Defaults to `toast.positionerProps.anchor`. */
  anchor?: ReferenceElement | null
}

const DEFAULTS: Record<string, any> = {
  side: 'top',
  sideOffset: 0,
  align: 'center',
  alignOffset: 0,
  avoidCollisions: true,
  collisionBoundary: [],
  collisionPadding: 5,
  arrowPadding: 5,
  hideShiftedArrow: false,
  sticky: 'partial',
  hideWhenDetached: false,
  positionStrategy: 'fixed',
  updatePositionStrategy: 'optimized',
  dir: 'ltr',
}

export const ToastPositioner = defineComponent(function ToastPositioner(
  props: ToastPositionerProps,
) {
  const resolvedProps = computed(() => {
    const fromToast = (props.toast?.positionerProps ?? {}) as Record<string, any>
    const own = props as Record<string, any>
    const resolved: Record<string, any> = {}
    const keys = new Set([...Object.keys(own), ...Object.keys(fromToast)])
    for (const key of keys) {
      if (key === 'toast' || key === 'anchor' || key === 'children')
        continue
      resolved[key] = own[key] ?? fromToast[key] ?? DEFAULTS[key]
    }
    if (typeof resolved.collisionBoundary === 'function')
      resolved.collisionBoundary = resolved.collisionBoundary()
    return resolved as PopperContentProps
  })

  const anchor = computed(() => props.anchor ?? props.toast?.positionerProps?.anchor ?? undefined)

  return () => (
    <ToastPositionerContext.Provider value={{}}>
      <PopperRoot>
        <PopperContent
          {...resolvedProps.value}
          reference={anchor.value as ReferenceElement | undefined}
        >
          {props.children}
        </PopperContent>
      </PopperRoot>
    </ToastPositionerContext.Provider>
  )
}, 'ToastPositioner')
