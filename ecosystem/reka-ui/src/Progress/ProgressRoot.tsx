import {
  computed,
  defineComponent,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { ProgressContext } from './context'
import type {
  ProgressContextValue,
  ProgressState,
} from './context'

export interface ProgressRootScope {
  /** Validated value, or `null` / `undefined` for indeterminate progress. */
  modelValue: number | null | undefined
}

export interface ProgressRootProps extends PrimitiveProps {
  /** Current progress value; nullish means indeterminate. */
  modelValue?: number | null
  /** Maximum value, must be greater than zero. Defaults to 100. */
  max?: number
  /** Accessible label text. Defaults to a rounded percentage. */
  getValueLabel?: (
    value: number | null | undefined,
    max: number,
  ) => string | undefined
  /** Accessible value text (aria-valuetext). */
  getValueText?: (
    value: number | null | undefined,
    max: number,
  ) => string | undefined
  onUpdateModelValue?: (value: number | null | undefined) => void
  onUpdateMax?: (value: number) => void
  children?: VNodeChildren | ((scope: ProgressRootScope) => any)
}

const DEFAULT_MAX = 100

function defaultValueLabel(
  value: number | null | undefined,
  max: number,
): string | undefined {
  return typeof value === 'number'
    ? `${Math.round((value / max) * DEFAULT_MAX)}%`
    : undefined
}

export const ProgressRoot = defineComponent(function ProgressRoot(
  props: ProgressRootProps,
) {
  const model = useControllableState<number | null | undefined>({
    value: () => props.modelValue,
    defaultValue: undefined,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })

  const effectiveMax = computed(() => {
    const raw = props.max ?? DEFAULT_MAX
    if (
      typeof raw === 'number' &&
      !Number.isNaN(raw) &&
      raw > 0
    ) {
      return raw
    }
    console.error(
      `[reka-ui] Invalid Progress max "${String(raw)}". Expected a number greater than 0; using 100.`,
    )
    return DEFAULT_MAX
  })

  const validatedValue = computed<number | null | undefined>(() => {
    const value = model.value
    if (value == null) return value
    if (
      typeof value === 'number' &&
      !Number.isNaN(value) &&
      value >= 0 &&
      value <= effectiveMax.value
    ) {
      return value
    }
    console.error(
      `[reka-ui] Invalid Progress modelValue "${String(value)}". Expected a number between 0 and ${effectiveMax.value}, or null/undefined for indeterminate progress; using null.`,
    )
    return null
  })

  watch(
    [effectiveMax, () => props.max],
    ([max]) => {
      if (max !== (props.max ?? DEFAULT_MAX)) props.onUpdateMax?.(max)
    },
    { immediate: true, flush: 'post' },
  )
  watch(
    validatedValue,
    (value) => {
      if (value !== model.value) model.value = value
    },
    { immediate: true, flush: 'post' },
  )

  const progressState = computed<ProgressState>(() => {
    if (validatedValue.value == null) return 'indeterminate'
    if (validatedValue.value === effectiveMax.value) return 'complete'
    return 'loading'
  })

  const context: ProgressContextValue = {
    modelValue: validatedValue,
    max: effectiveMax,
    progressState,
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      modelValue: _modelValue,
      max: _max,
      getValueLabel,
      getValueText,
      onUpdateModelValue: _onUpdateModelValue,
      onUpdateMax: _onUpdateMax,
      children,
      ...rest
    } = props
    const value = validatedValue.value
    const max = effectiveMax.value
    const label = (getValueLabel ?? defaultValueLabel)(value, max)
    const text = getValueText?.(value, max)
    const content =
      typeof children === 'function' ? children({ modelValue: value }) : children
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        role="progressbar"
        aria-valuemax={max}
        aria-valuemin={0}
        aria-valuenow={typeof value === 'number' ? value : undefined}
        aria-valuetext={text}
        aria-label={props['aria-label'] ?? label}
        data-state={progressState.value}
        data-value={value ?? undefined}
        data-max={max}
      >
        {content}
      </Primitive>
    )
    return createElement(ProgressContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'ProgressRoot')
