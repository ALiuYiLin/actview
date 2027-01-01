import { defineComponent, ref } from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { mergeStyle, setRef } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useScrollAreaRootContext } from './context'

export interface ScrollAreaViewportProps extends PrimitiveProps {
  /**
   * Nonce added to the style tag that hides native scrollbars. Useful with a
   * Content Security Policy that whitelists inline styles by nonce.
   */
  nonce?: string
  children?: VNodeChildren
}

const HIDE_NATIVE_SCROLLBARS = [
  '[data-reka-scroll-area-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}',
  '[data-reka-scroll-area-viewport]::-webkit-scrollbar{display:none;}',
].join('')

export const ScrollAreaViewport = defineComponent(function ScrollAreaViewport(
  props: ScrollAreaViewportProps,
) {
  const rootContext = useScrollAreaRootContext('ScrollAreaViewport')
  const viewportElement = ref<HTMLElement | null>(null)
  const contentElement = ref<HTMLElement | null>(null)

  const setViewportElement = (element: HTMLElement | null): void => {
    viewportElement.value = element
    // Registering from the element ref keeps the root context up to date even
    // when the user re-mounts the viewport by changing its key.
    rootContext.onViewportChange(element)
    setRef(props.elementRef, element)
  }
  const setContentElement = (element: HTMLElement | null): void => {
    contentElement.value = element
    rootContext.onContentChange(element)
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      nonce,
      style,
      children,
      tabIndex: _tabIndex,
      tabindex: _tabindex,
      ...rest
    } = props
    const tabIndex =
      'tabindex' in props
        ? props.tabindex
        : 'tabIndex' in props
          ? props.tabIndex
          : 0
    const viewportStyle = mergeStyle(style, {
      overflowX: rootContext.scrollbarXEnabled.value ? 'scroll' : 'hidden',
      overflowY: rootContext.scrollbarYEnabled.value ? 'scroll' : 'hidden',
    })
    const contentStyle = {
      minWidth: rootContext.scrollbarXEnabled.value ? 'fit-content' : undefined,
    }

    return (
      <>
        <Primitive
          {...rest}
          as="div"
          asChild={false}
          elementRef={setViewportElement}
          data-reka-scroll-area-viewport=""
          tabindex={tabIndex}
          style={viewportStyle}
        >
          <Primitive
            as={as}
            asChild={asChild}
            elementRef={setContentElement}
            style={contentStyle}
          >
            {children}
          </Primitive>
        </Primitive>
        <Primitive as="style" nonce={nonce}>
          {HIDE_NATIVE_SCROLLBARS}
        </Primitive>
      </>
    )
  }
}, 'ScrollAreaViewport')
