import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { ComboboxAnchor as RekaComboboxAnchor, ComboboxArrow as RekaComboboxArrow, ComboboxCancel as RekaComboboxCancel, ComboboxContent as RekaComboboxContent, ComboboxEmpty as RekaComboboxEmpty, ComboboxGroup as RekaComboboxGroup, ComboboxInput as RekaComboboxInput, ComboboxItem as RekaComboboxItem, ComboboxItemIndicator as RekaComboboxItemIndicator, ComboboxLabel as RekaComboboxLabel, ComboboxPortal as RekaComboboxPortal, ComboboxRoot, ComboboxSeparator as RekaComboboxSeparator, ComboboxTrigger as RekaComboboxTrigger, ComboboxViewport as RekaComboboxViewport } from '@actview/reka-ui/combobox'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

export type {
  ComboboxAnchorProps,
  ComboboxArrowProps,
  ComboboxCancelProps,
  ComboboxContentProps,
  ComboboxEmptyProps,
  ComboboxGroupProps,
  ComboboxInputProps,
  ComboboxItemIndicatorProps,
  ComboboxItemProps,
  ComboboxLabelProps,
  ComboboxPortalProps,
  ComboboxRootProps as ComboboxProps,
  ComboboxSeparatorProps,
  ComboboxTriggerProps,
  ComboboxViewportProps,
} from '@actview/reka-ui/combobox'

export const Combobox = ComboboxRoot
export const ComboboxPortal = RekaComboboxPortal
export const ComboboxAnchor = styled(RekaComboboxAnchor, 'combobox-anchor')
export const ComboboxInput = styled(RekaComboboxInput, 'combobox-input')
export const ComboboxTrigger = styled(RekaComboboxTrigger, 'combobox-trigger')
export const ComboboxContent = styled(RekaComboboxContent, 'combobox-content')
export const ComboboxViewport = styled(RekaComboboxViewport, 'combobox-viewport')
export const ComboboxEmpty = styled(RekaComboboxEmpty, 'combobox-empty')
export const ComboboxGroup = styled(RekaComboboxGroup, 'combobox-group')
export const ComboboxLabel = styled(RekaComboboxLabel, 'combobox-label')
export const ComboboxItem = styled(RekaComboboxItem, 'combobox-item')
export const ComboboxItemIndicator = styled(RekaComboboxItemIndicator, 'combobox-item-indicator')
export const ComboboxSeparator = styled(RekaComboboxSeparator, 'combobox-separator')
export const ComboboxArrow = styled(RekaComboboxArrow, 'combobox-arrow')
export const ComboboxCancel = styled(RekaComboboxCancel, 'combobox-cancel')
