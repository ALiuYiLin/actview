import { computed } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useRovingFocusItem } from '../internal/rovingFocus'

export interface ToolbarLinkProps extends PrimitiveProps {}

export function ToolbarLink(props: ToolbarLinkProps) {
  const {
    as = 'a',
    asChild = false,
    children,
    onKeyDown,
    ...rest
  } = props

  const roving = useRovingFocusItem()
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return
    if (event.key !== ' ') return
    event.preventDefault()
    ;(event.currentTarget as HTMLElement | null)?.click()
  }

  const rovingLayout = computed(() => {
    const {
      onKeyDown: rovingKeyDown,
      tabindex: rovingTabIndex,
      ...rovingProps
    } = roving.attrs()
    return { rovingKeyDown, rovingTabIndex, rovingProps }
  })

  return (
    <Primitive
      {...rest}
      {...rovingLayout.value.rovingProps}
      as={as}
      asChild={asChild}
      tabIndex={rovingLayout.value.rovingTabIndex}
      onKeyDown={mergeEventHandlers(
        mergeEventHandlers(onKeyDown, rovingLayout.value.rovingKeyDown),
        handleKeyDown,
      )}
    >
      {children}
    </Primitive>
  )
}
