import {
  computed,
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

export function AccordionContent(props: AccordionContentProps) {
  const {
    as = 'div',
    asChild = false,
    forceMount,
    id,
    children,
    ...rest
  } = props

  const root = useAccordionRootContext('AccordionContent')
  const item = useAccordionItemContext('AccordionContent')
  const contentElement = ref<HTMLElement | null>(null)
  const resolvedId = computed(() => id ?? item.generatedContentId)
  const presence = usePresence(() => item.open.value, contentElement)
  const shouldRender = computed(
    () =>
      forceMount === true ||
      !item.unmountOnHide.value ||
      presence.mounted.value,
  )
  const visible = computed(
    () =>
      forceMount === true ||
      item.open.value ||
      presence.leaving.value,
  )

  watch(
    resolvedId,
    (nextId) => {
      item.contentId.value = nextId
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    item.contentId.value = item.generatedContentId
  })

  return (
    <>
      {shouldRender.value ? (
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
          hidden={!visible.value}
        >
          {children}
        </Primitive>
      ) : null}
    </>
  )
}
