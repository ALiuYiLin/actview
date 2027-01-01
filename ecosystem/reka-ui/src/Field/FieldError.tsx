import {
  computed,
  onBeforeUnmount,
  ref,
  useId,
  watch,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { injectFieldRootContext } from './context'

export interface FieldErrorScope {
  /** The error messages this part displays. */
  errors: string[]
}

export interface FieldErrorProps extends PrimitiveProps {
  /** Id of the element. Auto-generated when not provided. */
  id?: string
  /**
   * Restricts when this error renders:
   * - a `ValidityState` key (e.g. `"valueMissing"`) — renders when that constraint fails.
   * - `true` — always renders, letting an external library control visibility.
   * - omitted — renders whenever the field is invalid.
   */
  match?: keyof ValidityState | boolean
  /** Used to force mounting when more control is needed. Useful when controlling animation with animation libraries. */
  forceMount?: boolean
  children?: VNodeChildren | ((scope: FieldErrorScope) => any)
}

export function FieldError(props: FieldErrorProps) {
  const {
    as = 'div',
    asChild = false,
    id,
    match: _match,
    forceMount = false,
    children,
    ...rest
  } = props

  const fieldContext = injectFieldRootContext()
  const errorElement = ref<Element | null>(null)
  const errorId = `reka-field-error-${useId()}`

  const isSpecificMatch = computed(() => typeof props.match === 'string')

  const visible = computed(() => {
    if (props.match === true) return true
    if (fieldContext.disabled.value || props.match === false) return false
    if (typeof props.match === 'string') {
      const validity = fieldContext.validity.value as unknown as Record<
        string,
        unknown
      >
      return validity[props.match] === true
    }
    return (
      fieldContext.serverErrors.value.length > 0 ||
      fieldContext.valid.value === false
    )
  })

  // A specific constraint shows the validation messages; otherwise server
  // errors take over while present.
  const messages = computed(() => {
    if (
      !isSpecificMatch.value &&
      fieldContext.serverErrors.value.length > 0
    ) {
      return fieldContext.serverErrors.value
    }
    return fieldContext.validationErrors.value
  })

  // Keep showing the last messages while the error animates out.
  const renderedMessages = ref<string[]>([])
  watch(
    [visible, messages],
    () => {
      if (visible.value) renderedMessages.value = messages.value
    },
    { immediate: true },
  )

  // Registration tracks visibility over time (not just at mount) — a
  // `FieldError` can become visible/hidden long after it first mounts (e.g.
  // once validation runs), and a hidden error must not describe the control.
  let unregister: (() => void) | undefined
  watch(
    visible,
    (isVisible) => {
      if (isVisible && !unregister) {
        unregister = fieldContext.registerDescription(errorId)
      } else if (!isVisible && unregister) {
        unregister()
        unregister = undefined
      }
    },
    { immediate: true },
  )
  onBeforeUnmount(() => unregister?.())

  const presence = usePresence(
    () => props.forceMount === true || visible.value,
    errorElement,
  )

  const shouldRender = computed(
    () => forceMount || presence.mounted.value,
  )

  return (
    <>
      {shouldRender.value ? (
        <Primitive
          {...rest}
          {...fieldContext.dataAttributes.value}
          id={id ?? errorId}
          elementRef={errorElement}
          as={as}
          asChild={asChild}
          data-state={visible.value ? 'open' : 'closed'}
        >
          {children == null ? (
            renderedMessages.value.length > 1 ? (
              <ul>
                {renderedMessages.value.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            ) : (
              <>{renderedMessages.value[0] ?? null}</>
            )
          ) : typeof children === 'function' ? (
            children({ errors: renderedMessages.value })
          ) : (
            children
          )}
        </Primitive>
      ) : null}
    </>
  )
}
