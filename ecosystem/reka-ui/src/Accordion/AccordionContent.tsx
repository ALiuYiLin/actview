import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  useAccordionItemContext,
  useAccordionRootContext,
} from './context'

export interface AccordionContentProps extends PrimitiveProps {
  forceMount?: boolean
}

export const AccordionContent = defineComponent(function AccordionContent(
  props: AccordionContentProps,
) {
  const root = useAccordionRootContext('AccordionContent')
  const item = useAccordionItemContext('AccordionContent')
  const contentElement = ref<HTMLElement | null>(null)
  const resolvedId = computed(() => props.id ?? item.generatedContentId)
  const presence = usePresence(() => item.open.value, contentElement)

  watch(
    resolvedId,
    (id) => {
      item.contentId.value = id
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    item.contentId.value = item.generatedContentId
  })

  return () => {
    const shouldRender =
      !!props.forceMount ||
      !item.unmountOnHide.value ||
      presence.mounted.value
    if (!shouldRender) return null
    const visible =
      !!props.forceMount || item.open.value || presence.leaving.value
    const {
      as = 'div',
      asChild = false,
      forceMount: _forceMount,
      id: _id,
      children,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={contentElement}
        id={resolvedId.value}
        role="region"
        aria-labelledby={item.triggerId.value}
        data-state={item.open.value ? 'open' : 'closed'}
        data-disabled={item.disabled.value ? '' : undefined}
        data-orientation={root.orientation.value}
        hidden={!visible}
      >
        {children}
      </Primitive>
    )
  }
}, 'AccordionContent')
