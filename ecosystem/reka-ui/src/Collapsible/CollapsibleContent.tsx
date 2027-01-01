import {
  computed,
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

export function CollapsibleContent(props: CollapsibleContentProps) {
  const {
    as = 'div',
    asChild = false,
    forceMount,
    id: _id,
    children,
    ...rest
  } = props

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

  const shouldRender = computed(
    () =>
      !!forceMount ||
      !context.unmountOnHide.value ||
      presence.mounted.value,
  )
  const visible = computed(
    () => !!forceMount || context.open.value || presence.leaving.value,
  )

  return (
    <>
      {shouldRender.value ? (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          elementRef={contentElement}
          id={resolvedId.value}
          data-state={context.open.value ? 'open' : 'closed'}
          data-disabled={context.disabled.value ? '' : undefined}
          hidden={!visible.value}
        >
          {children}
        </Primitive>
      ) : null}
    </>
  )
}
