import {
  computed,
  onBeforeUnmount,
  onMounted,
  useId,
} from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { injectFieldRootContext } from './context'

export interface FieldDescriptionProps extends PrimitiveProps {
  /** Id of the element. Auto-generated when not provided. */
  id?: string
}

export function FieldDescription(props: FieldDescriptionProps) {
  const {
    as = 'p',
    asChild = false,
    id: _id,
    children,
    ...rest
  } = props

  const fieldContext = injectFieldRootContext()
  const generatedId = `reka-field-description-${useId()}`
  const descriptionId = computed(() => props.id ?? generatedId)

  let unregister: (() => void) | undefined
  onMounted(() => {
    unregister = fieldContext.registerDescription(descriptionId.value)
  })
  onBeforeUnmount(() => unregister?.())

  return (
    <Primitive
      {...rest}
      {...fieldContext.dataAttributes.value}
      id={descriptionId.value}
      as={as}
      asChild={asChild}
    >
      {children}
    </Primitive>
  )
}
