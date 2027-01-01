import { computed } from 'actview'
import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'
import {
  useComboboxContentContext,
  useComboboxRootContext,
} from './context'

export interface ComboboxArrowProps extends PopperArrowProps {}

export function ComboboxArrow(props: ComboboxArrowProps) {
  const root = useComboboxRootContext('ComboboxArrow')
  const content = useComboboxContentContext('ComboboxArrow')
  const shouldRender = computed(
    () =>
      root.open.value &&
      !!content &&
      content.position.value === 'popper',
  )
  return (
    <>
      {shouldRender.value ? (
        <PopperArrow width={10} height={5} as="svg" {...props} />
      ) : null}
    </>
  )
}
