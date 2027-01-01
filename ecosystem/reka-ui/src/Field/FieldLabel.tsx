import { computed, defineComponent, onBeforeUnmount, onMounted } from 'actview'
import { Label } from '../Label'
import type { LabelProps } from '../Label'
import { mergeEventHandlers } from '../internal/merge'
import { injectFieldRootContext } from './context'

export interface FieldLabelProps extends LabelProps {
  /** Id of the label element. Auto-generated when not provided. */
  id?: string
  /**
   * Whether the label renders a native `label` element. Set to `false` when
   * rendering another element (e.g. `as="div"`): it then drops `for`, focuses
   * the control on click, and relies on the control's `aria-labelledby`.
   *
   * @defaultValue true
   */
  nativeLabel?: boolean
}

export const FieldLabel = defineComponent(function FieldLabel(
  props: FieldLabelProps,
) {
  const fieldContext = injectFieldRootContext()
  const nativeLabel = computed(() => props.nativeLabel !== false)
  const labelValueId = computed(() => props.id ?? fieldContext.generatedLabelId)

  let unregister: (() => void) | undefined
  onMounted(() => {
    unregister = fieldContext.registerLabel(() => labelValueId.value)
  })
  onBeforeUnmount(() => unregister?.())

  function handleClick(event: MouseEvent) {
    if (nativeLabel.value) return
    // Clicks on an interactive element inside the label are its own.
    if (
      (event.target as HTMLElement | null)?.closest(
        'button,input,select,textarea',
      )
    ) {
      return
    }
    fieldContext.focusControl()
  }

  function handlePointerDown(event: PointerEvent) {
    if (!nativeLabel.value) event.preventDefault()
  }

  return () => {
    const {
      as = 'label',
      asChild = false,
      nativeLabel: _nativeLabel,
      id: _id,
      for: htmlFor,
      children,
      onClick,
      onPointerDown,
      ...rest
    } = props
    return (
      <Label
        {...rest}
        {...fieldContext.dataAttributes.value}
        as={as}
        asChild={asChild}
        id={labelValueId.value}
        for={
          nativeLabel.value
            ? (htmlFor ?? fieldContext.getControlId())
            : undefined
        }
        onClick={mergeEventHandlers(onClick, handleClick)}
        onPointerDown={mergeEventHandlers(onPointerDown, handlePointerDown)}
      >
        {children}
      </Label>
    )
  }
}, 'FieldLabel')
