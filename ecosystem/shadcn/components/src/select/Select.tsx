import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { SelectArrow as RekaSelectArrow, SelectContent as RekaSelectContent, SelectGroup as RekaSelectGroup, SelectIcon as RekaSelectIcon, SelectItem as RekaSelectItem, SelectItemIndicator as RekaSelectItemIndicator, SelectItemText as RekaSelectItemText, SelectLabel as RekaSelectLabel, SelectPortal as RekaSelectPortal, SelectRoot, SelectScrollDownButton as RekaSelectScrollDownButton, SelectScrollUpButton as RekaSelectScrollUpButton, SelectSeparator as RekaSelectSeparator, SelectTrigger as RekaSelectTrigger, SelectValue as RekaSelectValue, SelectViewport as RekaSelectViewport } from '@actview/reka-ui/select'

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
  SelectArrowProps,
  SelectContentProps,
  SelectGroupProps,
  SelectIconProps,
  SelectItemIndicatorProps,
  SelectItemProps,
  SelectItemTextProps,
  SelectLabelProps,
  SelectPortalProps,
  SelectRootProps as SelectProps,
  SelectScrollDownButtonProps,
  SelectScrollUpButtonProps,
  SelectSeparatorProps,
  SelectTriggerProps,
  SelectValueProps,
  SelectViewportProps,
} from '@actview/reka-ui/select'

export const Select = SelectRoot
export const SelectPortal = RekaSelectPortal
export const SelectTrigger = styled(RekaSelectTrigger, 'select-trigger')
export const SelectValue = styled(RekaSelectValue, 'select-value')
export const SelectIcon = styled(RekaSelectIcon, 'select-icon')
export const SelectContent = styled(RekaSelectContent, 'select-content')
export const SelectViewport = styled(RekaSelectViewport, 'select-viewport')
export const SelectGroup = styled(RekaSelectGroup, 'select-group')
export const SelectLabel = styled(RekaSelectLabel, 'select-label')
export const SelectItem = styled(RekaSelectItem, 'select-item')
export const SelectItemText = styled(RekaSelectItemText, 'select-item-text')
export const SelectItemIndicator = styled(RekaSelectItemIndicator, 'select-item-indicator')
export const SelectSeparator = styled(RekaSelectSeparator, 'select-separator')
export const SelectScrollUpButton = styled(RekaSelectScrollUpButton, 'select-scroll-up-button')
export const SelectScrollDownButton = styled(RekaSelectScrollDownButton, 'select-scroll-down-button')
export const SelectArrow = styled(RekaSelectArrow, 'select-arrow')
