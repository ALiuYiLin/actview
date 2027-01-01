import { ListboxItemIndicator } from '../Listbox/ListboxItemIndicator'
import type { ListboxItemIndicatorProps } from '../Listbox/ListboxItemIndicator'

export interface ComboboxItemIndicatorProps
  extends ListboxItemIndicatorProps {}

export function ComboboxItemIndicator(
  props: ComboboxItemIndicatorProps,
) {
  return <ListboxItemIndicator {...props} />
}
