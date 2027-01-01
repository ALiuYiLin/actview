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
import { useCollapsibleContext } from './context'

export interface CollapsibleContentProps extends PrimitiveProps {
  forceMount?: boolean
}

export const CollapsibleContent = defineComponent(function CollapsibleContent(
  props: CollapsibleContentProps,
) {
  const context = useCollapsibleContext('CollapsibleContent')
  const contentElement = ref<HTMLElement | null>(null)
  const resolvedId = computed(() => props.id ?? context.generatedContentId)
  const presence = usePresence(() => context.open.value, contentElement)

  watch(
    resolvedId,
    (id) => {
      context.contentId.value = id
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    context.contentId.value = context.generatedContentId
  })

  return () => {
    const shouldRender =
      !!props.forceMount ||
      !context.unmountOnHide.value ||
      presence.mounted.value
    if (!shouldRender) return null
    const visible =
      !!props.forceMount || context.open.value || presence.leaving.value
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
        data-state={context.open.value ? 'open' : 'closed'}
        data-disabled={context.disabled.value ? '' : undefined}
        hidden={!visible}
      >
        {children}
      </Primitive>
    )
  }
}, 'CollapsibleContent')
