import {
  computed,
  defineComponent,
  ref,
  shallowRef,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { focusElement } from '../internal/dom'
import { getFormInputDescriptors } from '../internal/form'
import { mergeEventHandlers, mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { VISUALLY_HIDDEN_STYLE } from '../internal/visuallyHidden'
import { SliderRootContext } from './context'
import type {
  SliderRootContextValue,
  SliderThumbRecord,
} from './context'
import {
  ARROW_KEYS,
  BACK_KEYS,
  PAGE_KEYS,
  clamp,
  getClosestValueIndex,
  getDecimalCount,
  getNextSortedValues,
  getSliderOrientationInfo,
  hasMinStepsBetweenValues,
  isSecondaryMouseButton,
  linearScale,
  roundValue,
} from './utils'
import type {
  SliderDirection,
  SliderOrientation,
  SliderSlideDirection,
  SliderThumbAlignment,
} from './utils'

export interface SliderRootScope {
  /** Current slider values, or the raw nullish controlled value. */
  modelValue: number[] | null | undefined
  /** Alias of `modelValue` for consumers using the `value` prop convention. */
  value: number[] | null | undefined
}

export interface SliderRootProps extends PrimitiveProps {
  /**
   * Controlled value. When defined it takes precedence over `modelValue`.
   * A nullish value is controlled and behaves as an empty slider.
   */
  value?: number[] | null
  /** Controlled value; `undefined` means uncontrolled. */
  modelValue?: number[] | null
  /** Initial value for an uncontrolled slider. Defaults to `[0]`. */
  defaultValue?: number[]
  disabled?: boolean
  orientation?: SliderOrientation
  /** Reading direction used for horizontal pointer and keyboard input. */
  dir?: SliderDirection
  inverted?: boolean
  min?: number
  max?: number
  step?: number
  /** Multiplier for PageUp/PageDown and Shift+Arrow. Defaults to 10. */
  stepMultiplier?: number
  /** Minimum permitted steps between adjacent thumbs. */
  minStepsBetweenThumbs?: number
  /**
   * `contain` keeps the thumb inside the track; `overflow` lets it extend
   * beyond the track edges. Defaults to `contain`.
   */
  thumbAlignment?: SliderThumbAlignment
  /** Name used for the hidden numeric form inputs. */
  name?: string
  required?: boolean
  /** Produces `aria-valuetext` for a thumb. */
  getValueText?: (value: number, index: number) => string | undefined
  /** Called with the requested next value after an accepted interaction. */
  onUpdateModelValue?: (value: number[] | undefined) => void
  /** Called with the accepted value at the end of a keyboard or pointer interaction. */
  onValueCommit?: (value: number[]) => void
  children?: VNodeChildren | ((scope: SliderRootScope) => any)
}

export const SliderRoot = defineComponent(function SliderRoot(
  props: SliderRootProps,
) {
  const resolvedControlledValue = (): number[] | null | undefined =>
    props.value !== undefined ? props.value : props.modelValue

  const modelValue = useControllableState<number[] | null | undefined>({
    value: resolvedControlledValue,
    defaultValue: props.defaultValue ?? [0],
    onChange: (value) => {
      // Slider updates only ever write arrays; normalise the nullish union for
      // the callback contract.
      props.onUpdateModelValue?.(value ?? undefined)
    },
  })

  const currentModelValue = computed<number[]>(() =>
    Array.isArray(modelValue.value) ? [...modelValue.value] : [],
  )
  const orientation = computed<SliderOrientation>(() =>
    props.orientation === 'vertical' ? 'vertical' : 'horizontal',
  )
  const dir = computed<SliderDirection>(() =>
    props.dir === 'rtl' ? 'rtl' : 'ltr',
  )
  const inverted = computed(() => props.inverted === true)
  const disabled = computed(() => props.disabled === true)
  const min = computed(() =>
    typeof props.min === 'number' && Number.isFinite(props.min) ? props.min : 0,
  )
  const max = computed(() =>
    typeof props.max === 'number' && Number.isFinite(props.max)
      ? props.max
      : 100,
  )
  const step = computed(() =>
    typeof props.step === 'number' &&
    Number.isFinite(props.step) &&
    props.step > 0
      ? props.step
      : 1,
  )
  const stepMultiplier = computed(() =>
    typeof props.stepMultiplier === 'number' &&
    Number.isFinite(props.stepMultiplier)
      ? props.stepMultiplier
      : 10,
  )
  const minStepsBetweenThumbs = computed(() =>
    typeof props.minStepsBetweenThumbs === 'number' &&
    Number.isFinite(props.minStepsBetweenThumbs)
      ? Math.max(0, props.minStepsBetweenThumbs)
      : 0,
  )
  const thumbAlignment = computed<SliderThumbAlignment>(() =>
    props.thumbAlignment === 'overflow' ? 'overflow' : 'contain',
  )

  const rootElement = ref<HTMLElement | null>(null)
  const thumbRecords = shallowRef<SliderThumbRecord[]>([])
  const activeThumb = shallowRef<SliderThumbRecord | null>(null)

  const valueIndexToChange = computed(() => {
    const records = thumbRecords.value
    if (records.length === 0) return 0
    const index = activeThumb.value
      ? records.indexOf(activeThumb.value)
      : -1
    return index >= 0 ? index : 0
  })

  function setValueIndexToChange(index: number): void {
    activeThumb.value = thumbRecords.value[index] ?? null
  }

  function registerThumb(record: SliderThumbRecord): void {
    thumbRecords.value = [...thumbRecords.value, record]
  }

  function unregisterThumb(record: SliderThumbRecord): void {
    thumbRecords.value = thumbRecords.value.filter(
      (current) => current !== record,
    )
    if (activeThumb.value === record) activeThumb.value = null
  }

  function syncThumbs(): void {
    const records = thumbRecords.value
    if (records.length < 2) return
    if (records.some((record) => !record.elementRef.value)) return
    const sorted = [...records].sort((a, b) => {
      const aElement = a.elementRef.value
      const bElement = b.elementRef.value
      if (!aElement || !bElement || aElement === bElement) return 0
      const position = aElement.compareDocumentPosition(bElement)
      // Node.DOCUMENT_POSITION_FOLLOWING (4): b follows a.
      if (position & 4) return -1
      // Node.DOCUMENT_POSITION_PRECEDING (2): b precedes a.
      if (position & 2) return 1
      return 0
    })
    if (sorted.some((record, index) => record !== records[index])) {
      thumbRecords.value = sorted
    }
  }

  function focusThumbAt(index: number): void {
    const element = thumbRecords.value[index]?.elementRef.value
    if (element) focusElement(element)
  }

  function updateValues(
    value: number,
    atIndex: number,
    { commit = false }: { commit?: boolean } = {},
  ): void {
    const decimalCount = Math.max(
      getDecimalCount(min.value),
      getDecimalCount(step.value),
    )
    const snapToStep = roundValue(
      Math.round((value - min.value) / step.value) * step.value + min.value,
      decimalCount,
    )
    const nextValue = clamp(snapToStep, min.value, max.value)
    const nextValues = getNextSortedValues(
      currentModelValue.value,
      nextValue,
      atIndex,
    )

    if (
      !hasMinStepsBetweenValues(
        nextValues,
        minStepsBetweenThumbs.value,
        step.value,
      )
    ) {
      return
    }

    const nextIndex = nextValues.indexOf(nextValue)
    setValueIndexToChange(nextIndex)
    const hasChanged = String(nextValues) !== String(modelValue.value)
    if (hasChanged && commit) props.onValueCommit?.(nextValues)
    if (hasChanged) {
      focusThumbAt(nextIndex)
      modelValue.value = nextValues
    }
  }

  const activePointers = new Set<number>()
  let valuesBeforeSlideStart: number[] = []
  let rectRef: DOMRect | undefined
  let offsetPosition: number | undefined

  function resetPointerGeometry(): void {
    rectRef = undefined
    offsetPosition = undefined
  }

  function getValueFromPointerEvent(
    event: PointerEvent,
    slideStart = false,
  ): number {
    const orientationValue = orientation.value
    const info = getSliderOrientationInfo(
      orientationValue,
      dir.value,
      inverted.value,
    )
    const listeningElement =
      event.currentTarget instanceof HTMLElement
        ? event.currentTarget
        : rootElement.value
    const rect = rectRef ?? listeningElement?.getBoundingClientRect()
    if (!rect) return min.value

    const thumb =
      thumbRecords.value[valueIndexToChange.value]?.elementRef.value
    const thumbSize =
      thumbAlignment.value === 'contain' && thumb
        ? orientationValue === 'horizontal'
          ? thumb.clientWidth
          : thumb.clientHeight
        : 0

    if (
      !slideStart &&
      offsetPosition === undefined &&
      thumbAlignment.value === 'contain'
    ) {
      if (thumb) {
        const thumbRect = thumb.getBoundingClientRect()
        const extent =
          orientationValue === 'horizontal' ? thumbRect.width : thumbRect.height
        // Browsers report a real thumb box; zero-sized boxes (for example in
        // a DOM without layout) must not introduce an arbitrary offset.
        if (extent > 0 && thumbSize > 0) {
          offsetPosition =
            orientationValue === 'horizontal'
              ? event.clientX - thumbRect.left
              : event.clientY - thumbRect.top
        } else {
          offsetPosition = 0
        }
      } else {
        offsetPosition = 0
      }
    }

    const maxPosition =
      (orientationValue === 'horizontal' ? rect.width : rect.height) -
      thumbSize
    const output: [number, number] =
      orientationValue === 'horizontal'
        ? info.startEdge === 'left'
          ? [min.value, max.value]
          : [max.value, min.value]
        : info.startEdge === 'bottom'
          ? [max.value, min.value]
          : [min.value, max.value]
    const valueAt = linearScale([0, maxPosition], output)
    rectRef = rect

    const pointer =
      orientationValue === 'horizontal' ? event.clientX : event.clientY
    const relative =
      pointer - (orientationValue === 'horizontal' ? rect.left : rect.top)
    const position = slideStart
      ? relative - thumbSize / 2
      : relative - (offsetPosition ?? 0)
    return valueAt(position)
  }

  function findThumbIndex(target: EventTarget | null): number {
    if (!target) return -1
    return thumbRecords.value.findIndex((record) => {
      const element = record.elementRef.value
      if (!element) return false
      if (element === target) return true
      return target instanceof Node && element.contains(target)
    })
  }

  function handleSlideStart(value: number): void {
    const closestIndex = getClosestValueIndex(currentModelValue.value, value)
    updateValues(value, closestIndex)
    focusThumbAt(valueIndexToChange.value)
  }

  function handleSlideMove(value: number): void {
    updateValues(value, valueIndexToChange.value)
  }

  function finishSlide(): void {
    if (!disabled.value) {
      const index = valueIndexToChange.value
      const previous = valuesBeforeSlideStart[index]
      const next = currentModelValue.value[index]
      if (next !== previous) {
        props.onValueCommit?.(
          currentModelValue.value.map((value) =>
            clamp(value, min.value, max.value),
          ),
        )
      }
    }
    resetPointerGeometry()
  }

  function handlePointerDown(event: PointerEvent): void {
    if (disabled.value || isSecondaryMouseButton(event)) return
    valuesBeforeSlideStart = [...currentModelValue.value]
    const target = event.target as HTMLElement | null
    if (!target) return

    const pointerId = event.pointerId
    activePointers.add(pointerId)
    if (typeof target.setPointerCapture === 'function') {
      try {
        target.setPointerCapture(pointerId)
      } catch {
        // Capture is an optimisation; the active-pointer fallback still tracks
        // the drag when an element cannot capture.
      }
    }
    // A thumb focuses itself; otherwise the focus is moved to whichever thumb
    // the interaction changes.
    event.preventDefault()

    const thumbIndex = findThumbIndex(target)
    if (thumbIndex >= 0) {
      setValueIndexToChange(thumbIndex)
      focusThumbAt(thumbIndex)
    } else {
      handleSlideStart(getValueFromPointerEvent(event, true))
    }
    // Anchor the grab offset at pointerdown. The snapped thumb may have moved
    // away from the pointer (track clicks) or the pointer may be off-center
    // (thumb drags); computing the offset here keeps the rest of the drag
    // tracking from the gesture's start instead of from the first move.
    if (thumbAlignment.value === 'contain') {
      const thumb =
        thumbRecords.value[valueIndexToChange.value]?.elementRef.value
      const listening =
        event.currentTarget instanceof HTMLElement
          ? event.currentTarget
          : rootElement.value
      if (thumb && listening) {
        const rect = listening.getBoundingClientRect()
        const orientationValue = orientation.value
        const info = getSliderOrientationInfo(
          orientationValue,
          dir.value,
          inverted.value,
        )
        const thumbExtent =
          orientationValue === 'horizontal'
            ? thumb.clientWidth
            : thumb.clientHeight
        const maxPosition =
          (orientationValue === 'horizontal' ? rect.width : rect.height) -
          thumbExtent
        const current =
          currentModelValue.value[valueIndexToChange.value] ?? min.value
        const span = max.value - min.value
        let fraction = span === 0 ? 0 : (current - min.value) / span
        const outputReversed =
          orientationValue === 'horizontal'
            ? info.startEdge !== 'left'
            : info.startEdge === 'bottom'
        if (outputReversed) fraction = 1 - fraction
        const pointer =
          orientationValue === 'horizontal' ? event.clientX : event.clientY
        const rectStart =
          orientationValue === 'horizontal' ? rect.left : rect.top
        offsetPosition = pointer - rectStart - fraction * maxPosition
      }
    }
  }

  function handlePointerMove(event: PointerEvent): void {
    if (!activePointers.has(event.pointerId)) return
    handleSlideMove(getValueFromPointerEvent(event))
  }

  function handlePointerUp(event: PointerEvent): void {
    const wasActive = activePointers.delete(event.pointerId)
    const target = event.target as HTMLElement | null
    if (target && typeof target.hasPointerCapture === 'function') {
      try {
        if (target.hasPointerCapture(event.pointerId)) {
          target.releasePointerCapture(event.pointerId)
        }
      } catch {
        // The pointer may already have lost capture.
      }
    }
    if (wasActive) finishSlide()
  }

  function handleLostPointerCapture(event: PointerEvent): void {
    if (activePointers.delete(event.pointerId)) finishSlide()
  }

  function handlePointerCancel(event: PointerEvent): void {
    if (activePointers.delete(event.pointerId)) finishSlide()
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Home') {
      event.preventDefault()
      if (!disabled.value) updateValues(min.value, 0, { commit: true })
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      if (!disabled.value) {
        updateValues(
          max.value,
          Math.max(0, currentModelValue.value.length - 1),
          { commit: true },
        )
      }
      return
    }
    if (!PAGE_KEYS.includes(event.key) && !ARROW_KEYS.includes(event.key)) {
      return
    }

    event.preventDefault()
    if (disabled.value) return

    const isPageKey = PAGE_KEYS.includes(event.key)
    const isSkipKey =
      isPageKey || (event.shiftKey && ARROW_KEYS.includes(event.key))
    const multiplier = isSkipKey ? stepMultiplier.value : 1
    const orientationValue = orientation.value
    const info = getSliderOrientationInfo(
      orientationValue,
      dir.value,
      inverted.value,
    )
    const slideDirection: SliderSlideDirection =
      orientationValue === 'vertical'
        ? info.startEdge === 'bottom'
          ? 'from-bottom'
          : 'from-top'
        : info.startEdge === 'left'
          ? 'from-left'
          : 'from-right'
    const isBackKey = BACK_KEYS[slideDirection].includes(event.key)
    const direction = isBackKey ? -1 : 1
    const atIndex = valueIndexToChange.value
    const current = currentModelValue.value[atIndex] ?? min.value
    updateValues(
      current + step.value * multiplier * direction,
      atIndex,
      { commit: true },
    )
  }

  const context: SliderRootContextValue = {
    modelValue,
    currentModelValue,
    orientation,
    dir,
    inverted,
    disabled,
    min,
    max,
    step,
    minStepsBetweenThumbs,
    thumbAlignment,
    valueIndexToChange,
    thumbRecords,
    setValueIndexToChange,
    registerThumb,
    unregisterThumb,
    syncThumbs,
    getValueText: (value, index) => props.getValueText?.(value, index),
  }

  return () => {
    const {
      as = 'span',
      asChild = false,
      value: _value,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      disabled: _disabled,
      orientation: _orientation,
      dir: _dir,
      inverted: _inverted,
      min: _min,
      max: _max,
      step: _step,
      stepMultiplier: _stepMultiplier,
      minStepsBetweenThumbs: _minStepsBetweenThumbs,
      thumbAlignment: _thumbAlignment,
      name,
      required,
      getValueText: _getValueText,
      onUpdateModelValue: _onUpdateModelValue,
      onValueCommit: _onValueCommit,
      children,
      style,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onKeyDown,
      ...rest
    } = props

    const rawValue = modelValue.value
    const rendered =
      typeof children === 'function'
        ? children({ modelValue: rawValue, value: rawValue })
        : children

    const hiddenInputs: any[] = []
    if (name) {
      const descriptors = getFormInputDescriptors(
        name,
        currentModelValue.value,
      )
      if (descriptors.length === 0 && required) {
        descriptors.push({ name, value: '' })
      }
      for (const descriptor of descriptors) {
        hiddenInputs.push(
          <Primitive
            as="input"
            type="number"
            name={descriptor.name}
            value={descriptor.value == null ? '' : String(descriptor.value)}
            step={step.value}
            disabled={disabled.value}
            required={required === true}
            tabIndex={-1}
            aria-hidden="true"
            data-hidden=""
            style={VISUALLY_HIDDEN_STYLE}
          />,
        )
      }
    }

    const info = getSliderOrientationInfo(
      orientation.value,
      dir.value,
      inverted.value,
    )
    const thumbTransform =
      orientation.value === 'horizontal'
        ? info.startEdge !== 'left' && thumbAlignment.value === 'overflow'
          ? 'translateX(50%)'
          : 'translateX(-50%)'
        : info.startEdge === 'top' && thumbAlignment.value === 'overflow'
          ? 'translateY(-50%)'
          : 'translateY(50%)'

    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={rootElement}
        dir={dir.value}
        data-slider-impl=""
        data-orientation={orientation.value}
        data-disabled={disabled.value ? '' : undefined}
        aria-disabled={disabled.value ? true : undefined}
        style={mergeStyle(style, {
          '--reka-slider-thumb-transform': thumbTransform,
        })}
        onPointerDown={mergeEventHandlers(onPointerDown, handlePointerDown)}
        onPointerMove={mergeEventHandlers(onPointerMove, handlePointerMove)}
        onPointerUp={mergeEventHandlers(onPointerUp, handlePointerUp)}
        onPointerCancel={mergeEventHandlers(
          onPointerCancel,
          handlePointerCancel,
        )}
        onLostPointerCapture={mergeEventHandlers(
          onLostPointerCapture,
          handleLostPointerCapture,
        )}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {rendered}
        {hiddenInputs}
      </Primitive>
    )

    return createElement(SliderRootContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'SliderRoot')
