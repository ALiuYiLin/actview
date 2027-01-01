import {
  computed,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useScrollAreaRootContext } from './context'
import { observeElementResize, safeNumber } from './utils'

export interface ScrollAreaCornerProps extends PrimitiveProps {
  children?: VNodeChildren
}

/**
 * Fills the square where both scrollbars meet, sized from the scrollbar
 * elements. It only renders once both scrollbars have a non-zero size and the
 * root mode is not `scroll` (which has no persistent bars to meet).
 */
export function ScrollAreaCorner(props: ScrollAreaCornerProps) {
  const { as = 'div', asChild = false, style, children, ...rest } = props
  const rootContext = useScrollAreaRootContext('ScrollAreaCorner')
  const width = ref(0)
  const height = ref(0)

  function setCornerHeight(): void {
    const offsetHeight = safeNumber(rootContext.scrollbarX.value?.offsetHeight)
    rootContext.onCornerHeightChange(offsetHeight)
    height.value = offsetHeight
  }
  function setCornerWidth(): void {
    const offsetWidth = safeNumber(rootContext.scrollbarY.value?.offsetWidth)
    rootContext.onCornerWidthChange(offsetWidth)
    width.value = offsetWidth
  }

  watch(
    rootContext.scrollbarX,
    (scrollbarX, _oldX, onCleanup) => {
      setCornerHeight()
      if (!scrollbarX) return
      onCleanup(observeElementResize(scrollbarX, setCornerHeight))
    },
    { immediate: true, flush: 'post' },
  )
  watch(
    rootContext.scrollbarY,
    (scrollbarY, _oldY, onCleanup) => {
      setCornerWidth()
      if (!scrollbarY) return
      onCleanup(observeElementResize(scrollbarY, setCornerWidth))
    },
    { immediate: true, flush: 'post' },
  )

  // Drop the resize observers and corner CSS variables with the component.
  onBeforeUnmount(() => {
    rootContext.onCornerWidthChange(0)
    rootContext.onCornerHeightChange(0)
  })

  const hasCorner = computed(
    () =>
      rootContext.type.value !== 'scroll' &&
      !!rootContext.scrollbarX.value &&
      !!rootContext.scrollbarY.value,
  )
  const hasSize = computed(() => !!width.value && !!height.value)

  const cornerStyle = computed(() =>
    mergeStyle(style, {
      width: `${width.value}px`,
      height: `${height.value}px`,
      position: 'absolute',
      right: rootContext.dir.value === 'ltr' ? 0 : undefined,
      left: rootContext.dir.value === 'rtl' ? 0 : undefined,
      bottom: 0,
    }),
  )

  return (
    <>
      {!hasCorner.value || !hasSize.value
        ? null
        : (
            <Primitive
              {...rest}
              as={as}
              asChild={asChild}
              style={cornerStyle.value}
            >
              {children}
            </Primitive>
          )}
    </>
  )
}
