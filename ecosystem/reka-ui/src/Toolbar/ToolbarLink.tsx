import { defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useRovingFocusItem } from '../internal/rovingFocus'

export interface ToolbarLinkProps extends PrimitiveProps {}

export const ToolbarLink = defineComponent(function ToolbarLink(
  props: ToolbarLinkProps,
) {
  const roving = useRovingFocusItem()
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return
    if (event.key !== ' ') return
    event.preventDefault()
    ;(event.currentTarget as HTMLElement | null)?.click()
  }

  return () => {
    const {
      as = 'a',
      asChild = false,
      children,
      onKeyDown,
      ...rest
    } = props
    const rovingAttrs = roving.attrs()
    const {
      onKeyDown: rovingKeyDown,
      tabindex: rovingTabIndex,
      ...rovingProps
    } = rovingAttrs
    return (
      <Primitive
        {...rest}
        {...rovingProps}
        as={as}
        asChild={asChild}
        tabIndex={rovingTabIndex}
        onKeyDown={mergeEventHandlers(
          mergeEventHandlers(onKeyDown, rovingKeyDown),
          handleKeyDown,
        )}
      >
        {children}
      </Primitive>
    )
  }
}, 'ToolbarLink')
