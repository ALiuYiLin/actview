import {
  computed,
  onBeforeUnmount,
  ref,
  useId,
  watch,
} from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  useSelectItemContext,
  useSelectRootContext,
} from './context'

export interface SelectItemTextProps extends PrimitiveProps {}

export function SelectItemText(props: SelectItemTextProps) {
  const {
    as = 'span',
    asChild = false,
    id,
    children,
    ...rest
  } = props
  const root = useSelectRootContext('SelectItemText')
  const item = useSelectItemContext('SelectItemText')
  const elementRef = ref<HTMLElement | null>(null)
  const generatedId = useId()
  const originalId = item.textId.value
  const resolvedId = computed(
    () => id ?? originalId ?? generatedId,
  )
  watch(
    resolvedId,
    (value) => {
      item.textId.value = value
    },
    { immediate: true, flush: 'sync' },
  )
  watch(
    elementRef,
    (element) => {
      item.textRef.value = element
      root.notifyOptionTextChange()
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (item.textRef.value === elementRef.value) {
      item.textRef.value = null
    }
    if (item.textId.value === resolvedId.value) {
      item.textId.value = originalId ?? generatedId
    }
    root.notifyOptionTextChange()
  })

  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      elementRef={elementRef}
      id={resolvedId.value}
    >
      {children}
    </Primitive>
  )
}
