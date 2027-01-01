import { defineComponent } from 'actview'
import { ListboxItemIndicator } from '../Listbox/ListboxItemIndicator'
import type { ListboxItemIndicatorProps } from '../Listbox/ListboxItemIndicator'

export interface ComboboxItemIndicatorProps
  extends ListboxItemIndicatorProps {}

export const ComboboxItemIndicator = defineComponent(
  function ComboboxItemIndicator(props: ComboboxItemIndicatorProps) {
    return () => <ListboxItemIndicator {...props} />
  },
  'ComboboxItemIndicator',
)
