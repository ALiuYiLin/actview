import {
  defineComponent,
  onBeforeUnmount,
  ref,
} from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useListboxRootContext } from './context'

export interface ListboxContentProps extends PrimitiveProps {}

const NAVIGATION_KEYS = new Set([
  'ArrowDown',
  'ArrowUp',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
])

export const ListboxContent = defineComponent(function ListboxContent(
  props: ListboxContentProps,
) {
  const root = useListboxRootContext('ListboxContent')
  const isClickFocus = ref(false)
  let clickFocusTimer: ReturnType<typeof setTimeout> | undefined

  const handleMouseDown = (): void => {
    isClickFocus.value = true
    if (clickFocusTimer) clearTimeout(clickFocusTimer)
    clickFocusTimer = setTimeout(() => {
      isClickFocus.value = false
      clickFocusTimer = undefined
    }, 10)
  }
  const handleFocus = (event: FocusEvent): void => {
    if (isClickFocus.value) return
    root.onEnter(event)
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (NAVIGATION_KEYS.has(event.key)) {
      if (
        // Vertical lists ignore left/right; horizontal lists ignore up/down.
        (root.orientation.value === 'vertical' &&
          (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) ||
        (root.orientation.value === 'horizontal' &&
          (event.key === 'ArrowUp' || event.key === 'ArrowDown'))
      ) {
        return
      }
      event.preventDefault()
      if (root.focusable.value) root.onKeydownNavigation(event)
      return
    }
    if (event.key === 'Enter') {
      root.onKeydownEnter(event)
      return
    }
    root.onKeydownTypeAhead(event)
  }

  onBeforeUnmount(() => {
    if (clickFocusTimer) clearTimeout(clickFocusTimer)
  })

  return () => {
    const {
      as = 'div',
      asChild = false,
      children,
      onMouseDown,
      onFocus,
      onKeyDown,
      ...rest
    } = props
    const tabIndex =
      root.focusable.value && !root.highlightedElement.value ? 0 : -1
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        role="listbox"
        tabIndex={tabIndex}
        aria-orientation={root.orientation.value}
        aria-multiselectable={root.multiple.value}
        data-orientation={root.orientation.value}
        onMouseDown={mergeEventHandlers(onMouseDown, handleMouseDown)}
        onFocus={mergeEventHandlers(onFocus, handleFocus)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {children}
      </Primitive>
    )
  }
}, 'ListboxContent')
