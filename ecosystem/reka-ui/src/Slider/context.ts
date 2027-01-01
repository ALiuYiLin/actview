import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'
import type {
  SliderDirection,
  SliderOrientation,
  SliderThumbAlignment,
} from './utils'

export interface SliderThumbRecord {
  elementRef: Ref<HTMLElement | null>
}

export interface SliderRootContextValue {
  /** Raw controllable value (`value` / `modelValue`). */
  modelValue: ComputedRef<number[] | null | undefined>
  /** Always an array; a nullish or non-array value reads as empty. */
  currentModelValue: ComputedRef<number[]>
  orientation: ComputedRef<SliderOrientation>
  dir: ComputedRef<SliderDirection>
  inverted: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  min: ComputedRef<number>
  max: ComputedRef<number>
  step: ComputedRef<number>
  minStepsBetweenThumbs: ComputedRef<number>
  thumbAlignment: ComputedRef<SliderThumbAlignment>
  /** Index of the thumb currently driven by keyboard or pointer input. */
  valueIndexToChange: ComputedRef<number>
  /** Thumbs in DOM order. */
  thumbRecords: Ref<SliderThumbRecord[]>
  setValueIndexToChange: (index: number) => void
  registerThumb: (record: SliderThumbRecord) => void
  unregisterThumb: (record: SliderThumbRecord) => void
  /** Re-sort registered thumbs by DOM order after a mount or ref change. */
  syncThumbs: () => void
  getValueText?: (value: number, index: number) => string | undefined
}

export const SliderRootContext = createContext<SliderRootContextValue | null>(
  null,
)

export function useSliderRootContext(
  name = 'Slider',
): SliderRootContextValue {
  const context = useContext(SliderRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside SliderRoot.`)
  }
  return context
}

/** Upstream-compatible alias for the root context accessor. */
export const injectSliderRootContext = useSliderRootContext
