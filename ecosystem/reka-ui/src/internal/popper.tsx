import {
  computed,
  createContext,
  defineComponent,
  onBeforeUnmount,
  ref,
  useContext,
  watch,
} from 'actview'
import type { Ref } from 'actview'
import { createElement } from '@actview/jsx'
import {
  arrow as floatingArrow,
  autoUpdate,
  computePosition,
  flip,
  hide as floatingHide,
  limitShift,
  offset,
  shift,
  size,
} from '@floating-ui/dom'
import type {
  ComputePositionConfig,
  Placement,
  ReferenceElement,
  Side as FloatingSide,
} from '@floating-ui/dom'
import { mergeRefs, mergeStyle } from './merge'
import { Primitive } from './primitive'
import type { PrimitiveProps } from './primitive'

export type Side = FloatingSide
export type Align = 'start' | 'center' | 'end'
type FloatingMiddleware = NonNullable<
  ComputePositionConfig['middleware']
>[number]

export interface PopperContextValue {
  anchor: Ref<ReferenceElement | null>
  setAnchor: (element: ReferenceElement | null) => void
}

export const PopperContext = createContext<PopperContextValue | null>(null)

export function usePopperContext(name = 'Popper'): PopperContextValue {
  const context = useContext(PopperContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside a PopperRoot.`)
  }
  return context
}

export const PopperRoot = defineComponent(function PopperRoot(props: {
  children?: any
}) {
  const anchor = ref<ReferenceElement | null>(null)
  const context: PopperContextValue = {
    anchor,
    setAnchor: (element) => {
      anchor.value = element
    },
  }
  return () =>
    createElement(PopperContext.Provider, {
      value: context,
      children: props.children,
    })
}, 'PopperRoot')

export function usePopperAnchor(
  element: Ref<HTMLElement | null>,
  reference?: () => ReferenceElement | undefined,
  enabled?: () => boolean,
): void {
  const context = usePopperContext('PopperAnchor')
  watch(
    [element, () => reference?.(), () => enabled?.() ?? true],
    ([currentElement, customReference, active], _old, onCleanup) => {
      if (!active) return
      const anchor = customReference ?? (currentElement as ReferenceElement | null)
      if (!anchor) return
      context.setAnchor(anchor)
      onCleanup(() => {
        if (context.anchor.value === anchor) context.setAnchor(null)
      })
    },
    { immediate: true, flush: 'post' },
  )
}

export interface PopperContentContextValue {
  placedSide: Ref<Side>
  placedAlign: Ref<Align>
  arrowX: Ref<number>
  arrowY: Ref<number>
  shouldHideArrow: Ref<boolean>
  arrowElement: Ref<HTMLElement | null>
  setArrowElement: (element: HTMLElement | null) => void
}

export const PopperContentContext =
  createContext<PopperContentContextValue | null>(null)

export function usePopperContentContext(
  name = 'PopperArrow',
): PopperContentContextValue {
  const context = useContext(PopperContentContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside PopperContent.`)
  }
  return context
}

export interface PopperContentProps extends PrimitiveProps {
  side?: Side
  sideOffset?: number
  align?: Align
  alignOffset?: number
  avoidCollisions?: boolean
  collisionBoundary?: Element | null | Array<Element | null>
  collisionPadding?: number | Partial<Record<Side, number>>
  arrowPadding?: number
  /** Hide the arrow when collision shifting prevents it from being centered. */
  hideShiftedArrow?: boolean
  sticky?: 'partial' | 'always'
  hideWhenDetached?: boolean
  positionStrategy?: 'fixed' | 'absolute'
  updatePositionStrategy?: 'optimized' | 'always'
  dir?: 'ltr' | 'rtl'
  reference?: ReferenceElement
  contentElementRef?: Ref<HTMLElement | null>
  /** Internal: content that is kept mounted but hidden should not track position. */
  present?: boolean
  onPlaced?: () => void
}

function getSideAndAlign(placement: Placement): [Side, Align] {
  const [side, align = 'center'] = placement.split('-')
  return [side as Side, align as Align]
}

function isNotNull<T>(value: T | null): value is T {
  return value !== null
}

function transformOrigin(options: {
  arrowWidth: number
  arrowHeight: number
  dir: 'ltr' | 'rtl'
}): FloatingMiddleware {
  return {
    name: 'transformOrigin',
    options,
    fn(data: any) {
      const { placement, rects, middlewareData } = data
      const cannotCenterArrow = middlewareData.arrow?.centerOffset !== 0
      const isArrowHidden = cannotCenterArrow
      const arrowWidth = isArrowHidden ? 0 : options.arrowWidth
      const arrowHeight = isArrowHidden ? 0 : options.arrowHeight
      const [placedSide, placedAlign] = getSideAndAlign(placement)
      const noArrowAlignX = {
        start: options.dir === 'rtl' ? '100%' : '0%',
        center: '50%',
        end: options.dir === 'rtl' ? '0%' : '100%',
      }[placedAlign]
      const noArrowAlignY = {
        start: '0%',
        center: '50%',
        end: '100%',
      }[placedAlign]
      const arrowXCenter = (middlewareData.arrow?.x ?? 0) + arrowWidth / 2
      const arrowYCenter = (middlewareData.arrow?.y ?? 0) + arrowHeight / 2

      let x = ''
      let y = ''
      if (placedSide === 'bottom') {
        x = isArrowHidden ? noArrowAlignX : `${arrowXCenter}px`
        y = `${-arrowHeight}px`
      } else if (placedSide === 'top') {
        x = isArrowHidden ? noArrowAlignX : `${arrowXCenter}px`
        y = `${rects.floating.height + arrowHeight}px`
      } else if (placedSide === 'right') {
        x = `${-arrowHeight}px`
        y = isArrowHidden ? noArrowAlignY : `${arrowYCenter}px`
      } else if (placedSide === 'left') {
        x = `${rects.floating.width + arrowHeight}px`
        y = isArrowHidden ? noArrowAlignY : `${arrowYCenter}px`
      }
      return { data: { x, y } }
    },
  }
}

/**
 * Shared floating content built on @floating-ui/dom. The outer wrapper is
 * positioned; the inner Primitive is the observable content root and receives
 * consumer classes/styles, placement data and the Popper CSS variables.
 */
export const PopperContent = defineComponent(function PopperContent(
  props: PopperContentProps,
) {
  const context = usePopperContext('PopperContent')
  const contentRef = ref<HTMLElement | null>(null)
  const arrowElement = ref<HTMLElement | null>(null)
  const placedSide = ref<Side>(
    props.side ?? 'bottom',
  )
  const placedAlign = ref<Align>(props.align ?? 'center')
  const arrowX = ref(0)
  const arrowY = ref(0)
  const shouldHideArrow = ref(false)
  const isPositioned = ref(false)
  const wrapperX = ref(0)
  const wrapperY = ref(0)
  const referenceHidden = ref(false)
  const availableWidth = ref(0)
  const availableHeight = ref(0)
  const anchorWidth = ref(0)
  const anchorHeight = ref(0)
  const transformOriginValue = ref('')

  const placement = computed<Placement>(() => {
    const align = props.align ?? 'center'
    return `${props.side ?? 'bottom'}${
      align === 'center' ? '' : `-${align}`
    }` as Placement
  })
  const reference = computed<ReferenceElement | null>(
    () => props.reference ?? context.anchor.value,
  )
  const collisionBoundary = computed(() =>
    Array.isArray(props.collisionBoundary)
      ? props.collisionBoundary
      : props.collisionBoundary
        ? [props.collisionBoundary]
        : [],
  )
  const collisionPadding = computed(() =>
    typeof props.collisionPadding === 'number'
      ? props.collisionPadding
      : {
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          ...props.collisionPadding,
        },
  )

  watch(
    [
      reference,
      contentRef,
      arrowElement,
      () => props.present !== false,
      placement,
      () => props.sideOffset ?? 0,
      () => props.alignOffset ?? 0,
      () => props.avoidCollisions !== false,
      collisionBoundary,
      collisionPadding,
      () => props.arrowPadding ?? 0,
      () => props.hideShiftedArrow !== false,
      () => props.sticky ?? 'partial',
      () => props.hideWhenDetached === true,
      () => props.positionStrategy ?? 'fixed',
      () => props.updatePositionStrategy ?? 'optimized',
      () => props.dir ?? 'ltr',
    ],
    (values, _old, onCleanup) => {
      const referenceElement = values[0] as ReferenceElement | null
      const floatingElement = values[1] as HTMLElement | null
      const arrowNow = values[2] as HTMLElement | null
      const present = values[3] as boolean
      if (!referenceElement || !floatingElement || !present) return

      let cancelled = false
      const detectOverflowOptions = {
        padding: collisionPadding.value,
        boundary: collisionBoundary.value.filter(isNotNull),
        altBoundary: collisionBoundary.value.length > 0,
      }

      const update = async (): Promise<void> => {
        if (cancelled) return
        const arrowHeight = arrowNow?.offsetHeight ?? 0
        const arrowWidth = arrowNow?.offsetWidth ?? 0
        const middleware: FloatingMiddleware[] = [
          offset({
            mainAxis: (props.sideOffset ?? 0) + arrowHeight,
            alignmentAxis: props.alignOffset ?? 0,
          }),
        ]
        if (props.avoidCollisions !== false) {
          middleware.push(
            flip({
              ...detectOverflowOptions,
              padding: collisionPadding.value,
              boundary: detectOverflowOptions.boundary,
            }),
            shift({
              mainAxis: true,
              crossAxis: false,
              padding: collisionPadding.value,
              boundary: detectOverflowOptions.boundary,
              limiter:
                (props.sticky ?? 'partial') === 'partial'
                  ? limitShift()
                  : undefined,
            }),
          )
        }
        middleware.push(
          size({
            ...detectOverflowOptions,
            apply: ({ rects, availableWidth: width, availableHeight: height }) => {
              availableWidth.value = width
              availableHeight.value = height
              anchorWidth.value = rects.reference.width
              anchorHeight.value = rects.reference.height
            },
          }),
        )
        if (arrowNow) {
          middleware.push(
            floatingArrow({
              element: arrowNow,
              padding: props.arrowPadding ?? 0,
            }),
          )
        }
        middleware.push(
          transformOrigin({
            arrowWidth,
            arrowHeight,
            dir: props.dir ?? 'ltr',
          }),
        )
        if (props.hideWhenDetached) {
          middleware.push(
            floatingHide({
              strategy: 'referenceHidden',
              ...detectOverflowOptions,
            }),
          )
        }

        try {
          const result = await computePosition(referenceElement, floatingElement, {
            strategy: props.positionStrategy ?? 'fixed',
            placement: placement.value,
            middleware,
          })
          if (cancelled) return
          const [side, align] = getSideAndAlign(result.placement)
          placedSide.value = side
          placedAlign.value = align
          arrowX.value = result.middlewareData.arrow?.x ?? 0
          arrowY.value = result.middlewareData.arrow?.y ?? 0
          shouldHideArrow.value =
            (props.hideShiftedArrow !== false) &&
            result.middlewareData.arrow?.centerOffset !== 0
          referenceHidden.value = !!(
            result.middlewareData.hide as
              | { referenceHidden?: boolean }
              | undefined
          )?.referenceHidden
          const origin = result.middlewareData.transformOrigin as
            | { x?: string; y?: string }
            | undefined
          transformOriginValue.value = [origin?.x, origin?.y]
            .filter((part) => part != null)
            .join(' ')
          isPositioned.value = true
          wrapperX.value = result.x
          wrapperY.value = result.y
          props.onPlaced?.()
        } catch {
          // A detached or unmounted reference can reject while an animation
          // is closing; the next valid update will recover.
        }
      }

      isPositioned.value = false
      const stop = autoUpdate(referenceElement, floatingElement, () => {
        void update()
      }, {
        animationFrame: (props.updatePositionStrategy ?? 'optimized') === 'always',
        layoutShift: true,
      })
      void update()
      onCleanup(() => {
        cancelled = true
        stop()
      })
    },
    { immediate: true, flush: 'post' },
  )

  const contentContext: PopperContentContextValue = {
    placedSide,
    placedAlign,
    arrowX,
    arrowY,
    shouldHideArrow,
    arrowElement,
    setArrowElement: (element) => {
      arrowElement.value = element
    },
  }

  const positioningStyle = computed(() => ({
    position: props.positionStrategy ?? 'fixed',
    left: `${wrapperX.value}px`,
    top: `${wrapperY.value}px`,
    minWidth: 'max-content',
    '--reka-popper-transform-origin': transformOriginValue.value || undefined,
    '--reka-popper-available-width': `${availableWidth.value}px`,
    '--reka-popper-available-height': `${availableHeight.value}px`,
    '--reka-popper-anchor-width': `${anchorWidth.value}px`,
    '--reka-popper-anchor-height': `${anchorHeight.value}px`,
    ...(!isPositioned.value
      ? { transform: 'translate(0, -200%)' }
      : {}),
    ...(referenceHidden.value
      ? { visibility: 'hidden', pointerEvents: 'none' }
      : {}),
  }))

  return () => {
    const {
      as = 'div',
      asChild = false,
      side: _side,
      sideOffset: _sideOffset,
      align: _align,
      alignOffset: _alignOffset,
      avoidCollisions: _avoidCollisions,
      collisionBoundary: _collisionBoundary,
      collisionPadding: _collisionPadding,
      arrowPadding: _arrowPadding,
      hideShiftedArrow: _hideShiftedArrow,
      sticky: _sticky,
      hideWhenDetached: _hideWhenDetached,
      positionStrategy: _positionStrategy,
      updatePositionStrategy: _updatePositionStrategy,
      dir = 'ltr',
      reference: _reference,
      contentElementRef,
      present: _present,
      onPlaced: _onPlaced,
      elementRef: externalElementRef,
      style,
      children,
      ...rest
    } = props

    const wrapper = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={mergeRefs(
          contentRef,
          contentElementRef,
          externalElementRef,
        )}
        dir={dir}
        data-side={placedSide.value}
        data-align={placedAlign.value}
        style={mergeStyle(
          style,
          mergeStyle(
            positioningStyle.value,
            !isPositioned.value
              ? { animationName: 'none' }
              : undefined,
          ),
        )}
      >
        {children}
      </Primitive>
    )
    return createElement(PopperContentContext.Provider, {
      value: contentContext,
      children: wrapper,
    })
  }
}, 'PopperContent')

export interface PopperArrowProps extends PrimitiveProps {
  width?: number
  height?: number
  rounded?: boolean
}

const OPPOSITE_SIDE: Record<Side, Side> = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
}

/**
 * Shared arrow shape. The outer span is measured by floating-ui's arrow
 * middleware; the inner Primitive is the consumer-addressable shape.
 */
export const PopperArrow = defineComponent(function PopperArrow(
  props: PopperArrowProps,
) {
  const content = usePopperContentContext('PopperArrow')
  const arrowWrapper = ref<HTMLSpanElement | null>(null)
  watch(
    arrowWrapper,
    (element) => {
      content.setArrowElement(element)
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    content.setArrowElement(null)
  })

  return () => {
    const {
      width = 10,
      height = 5,
      rounded = false,
      as = 'svg',
      asChild = false,
      children,
      elementRef: externalElementRef,
      style,
      ...rest
    } = props
    const side = content.placedSide.value
    const baseSide = OPPOSITE_SIDE[side]
    const arrowStyle: Record<string, any> = {
      position: 'absolute',
      [baseSide]: 0,
      transformOrigin: {
        top: '',
        right: '0 0',
        bottom: 'center 0',
        left: '100% 0',
      }[side],
      transform: {
        top: 'translateY(100%)',
        right: 'translateY(50%) rotate(90deg) translateX(-50%)',
        bottom: 'rotate(180deg)',
        left: 'translateY(50%) rotate(-90deg) translateX(50%)',
      }[side],
    }
    if (side === 'top' || side === 'bottom') {
      arrowStyle.left = `${content.arrowX.value}px`
    } else {
      arrowStyle.top = `${content.arrowY.value}px`
    }
    if (content.shouldHideArrow.value) arrowStyle.visibility = 'hidden'

    const defaultPath = rounded
      ? 'M0 0L4.58579 4.58579C5.36683 5.36683 6.63316 5.36684 7.41421 4.58579L12 0'
      : 'M0 0L6 6L12 0'
    const arrowChildren =
      children ?? (asChild ? undefined : <path d={defaultPath} />)

    return (
      <span ref={arrowWrapper} style={arrowStyle}>
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          elementRef={externalElementRef}
          width={width}
          height={height}
          viewBox={asChild ? undefined : '0 0 12 6'}
          preserveAspectRatio={asChild ? undefined : 'none'}
          style={mergeStyle(style, { display: 'block' })}
        >
          {arrowChildren}
        </Primitive>
      </span>
    )
  }
}, 'PopperArrow')
