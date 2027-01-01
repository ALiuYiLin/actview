import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'actview'
import { mergeEventHandlers, mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSliderRootContext } from './context'
import type { SliderThumbRecord } from './context'
import {
  convertValueToPercentage,
  getLabel,
  getSliderOrientationInfo,
  getThumbInBoundsOffset,
} from './utils'

export interface SliderThumbProps extends PrimitiveProps {}

export const SliderThumb = defineComponent(function SliderThumb(
  props: SliderThumbProps,
) {
  const context = useSliderRootContext('SliderThumb')
  const elementRef = ref<HTMLElement | null>(null)
  const record: SliderThumbRecord = { elementRef }
  context.registerThumb(record)

  watch(
    elementRef,
    (element) => {
      if (element) context.syncThumbs()
    },
    { flush: 'post' },
  )

  const index = computed(() => context.thumbRecords.value.indexOf(record))
  const value = computed(() => {
    const currentIndex = index.value
    return currentIndex >= 0
      ? context.currentModelValue.value[currentIndex]
      : undefined
  })
  const info = computed(() =>
    getSliderOrientationInfo(
      context.orientation.value,
      context.dir.value,
      context.inverted.value,
    ),
  )
  const percent = computed(() =>
    value.value === undefined
      ? 0
      : convertValueToPercentage(
          value.value,
          context.min.value,
          context.max.value,
        ),
  )
  const label = computed(() =>
    getLabel(
      Math.max(index.value, 0),
      // Reka names thumbs from the number of values so the first render (and
      // SSR) already knows whether this is a single, minimum/maximum, or
      // indexed thumb, rather than waiting for every thumb to register.
      context.currentModelValue.value.length,
    ),
  )

  const measuredSize = ref(0)
  let observer: ResizeObserver | undefined
  function measure(): void {
    const element = elementRef.value
    if (!element) return
    const size =
      info.value.size === 'width'
        ? element.offsetWidth
        : element.offsetHeight
    if (size !== measuredSize.value) measuredSize.value = size
  }
  const thumbInBoundsOffset = computed(() => {
    if (
      context.thumbAlignment.value === 'overflow' ||
      measuredSize.value === 0
    ) {
      return 0
    }
    return getThumbInBoundsOffset(
      measuredSize.value,
      percent.value,
      info.value.direction,
    )
  })

  onMounted(() => {
    measure()
    context.syncThumbs()
    const element = elementRef.value
    if (element && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => measure())
      observer.observe(element)
    }
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = undefined
    context.unregisterThumb(record)
  })

  return () => {
    const {
      as = 'span',
      asChild = false,
      children,
      style,
      onFocus,
      ...rest
    } = props
    const currentValue = value.value
    const explicitValueText = props['aria-valuetext']
    const valueText =
      explicitValueText ??
      (currentValue === undefined
        ? undefined
        : context.getValueText?.(
            currentValue,
            Math.max(index.value, 0),
          ) ?? String(currentValue))
    const explicitLabel = props['aria-label']
    const labelledBy = props['aria-labelledby']
    const ariaLabel =
      explicitLabel ??
      (labelledBy === undefined ? label.value : undefined)

    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        role="slider"
        tabIndex={context.disabled.value ? undefined : (props.tabIndex ?? 0)}
        aria-label={ariaLabel}
        aria-disabled={context.disabled.value || undefined}
        aria-valuenow={currentValue}
        aria-valuemin={context.min.value}
        aria-valuemax={context.max.value}
        aria-valuetext={valueText}
        aria-orientation={context.orientation.value}
        data-disabled={context.disabled.value ? '' : undefined}
        data-orientation={context.orientation.value}
        style={mergeStyle(style, {
          position: 'absolute',
          transform: 'var(--reka-slider-thumb-transform)',
          [info.value.startEdge]: `calc(${percent.value}% + ${thumbInBoundsOffset.value}px)`,
          display: currentValue === undefined ? 'none' : undefined,
        })}
        onFocus={mergeEventHandlers(onFocus, () => {
          context.setValueIndexToChange(index.value)
        })}
      >
        {children}
      </Primitive>
    )
  }
}, 'SliderThumb')
