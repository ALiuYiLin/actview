import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction, HTMLAttributes } from '@actview/jsx'
import { DropdownMenuArrow as RekaDropdownMenuArrow, DropdownMenuCheckboxItem as RekaDropdownMenuCheckboxItem, DropdownMenuContent as RekaDropdownMenuContent, DropdownMenuGroup as RekaDropdownMenuGroup, DropdownMenuItem as RekaDropdownMenuItem, DropdownMenuItemIndicator as RekaDropdownMenuItemIndicator, DropdownMenuLabel as RekaDropdownMenuLabel, DropdownMenuPortal as RekaDropdownMenuPortal, DropdownMenuRadioGroup as RekaDropdownMenuRadioGroup, DropdownMenuRadioItem as RekaDropdownMenuRadioItem, DropdownMenuRoot, DropdownMenuSeparator as RekaDropdownMenuSeparator, DropdownMenuSub as RekaDropdownMenuSub, DropdownMenuSubContent as RekaDropdownMenuSubContent, DropdownMenuSubTrigger as RekaDropdownMenuSubTrigger, DropdownMenuTrigger as RekaDropdownMenuTrigger } from '@actview/reka-ui/dropdown-menu'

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
  DropdownMenuArrowProps,
  DropdownMenuCheckboxItemProps,
  DropdownMenuContentProps,
  DropdownMenuGroupProps,
  DropdownMenuItemIndicatorProps,
  DropdownMenuItemProps,
  DropdownMenuLabelProps,
  DropdownMenuPortalProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRadioItemProps,
  DropdownMenuRootProps as DropdownMenuProps,
  DropdownMenuSeparatorProps,
  DropdownMenuSubContentProps,
  DropdownMenuSubProps,
  DropdownMenuSubTriggerProps,
  DropdownMenuTriggerProps,
} from '@actview/reka-ui/dropdown-menu'

export const DropdownMenu = DropdownMenuRoot
export const DropdownMenuPortal = RekaDropdownMenuPortal
export const DropdownMenuSub = RekaDropdownMenuSub
export const DropdownMenuTrigger = styled(RekaDropdownMenuTrigger, 'dropdown-menu-trigger')
export const DropdownMenuContent = styled(RekaDropdownMenuContent, 'dropdown-menu-content')
export const DropdownMenuItem = styled(RekaDropdownMenuItem, 'dropdown-menu-item')
export const DropdownMenuGroup = styled(RekaDropdownMenuGroup, 'dropdown-menu-group')
export const DropdownMenuLabel = styled(RekaDropdownMenuLabel, 'dropdown-menu-label')
export const DropdownMenuSeparator = styled(RekaDropdownMenuSeparator, 'dropdown-menu-separator')
export const DropdownMenuCheckboxItem = styled(RekaDropdownMenuCheckboxItem, 'dropdown-menu-checkbox-item')
export const DropdownMenuRadioGroup = styled(RekaDropdownMenuRadioGroup, 'dropdown-menu-radio-group')
export const DropdownMenuRadioItem = styled(RekaDropdownMenuRadioItem, 'dropdown-menu-radio-item')
export const DropdownMenuItemIndicator = styled(RekaDropdownMenuItemIndicator, 'dropdown-menu-item-indicator')
export const DropdownMenuSubTrigger = styled(RekaDropdownMenuSubTrigger, 'dropdown-menu-sub-trigger')
export const DropdownMenuSubContent = styled(RekaDropdownMenuSubContent, 'dropdown-menu-sub-content')
export const DropdownMenuArrow = styled(RekaDropdownMenuArrow, 'dropdown-menu-arrow')

export function DropdownMenuShortcut(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <span {...rest} data-slot="dropdown-menu-shortcut" class={['sd-dropdown-menu-shortcut', className]}>
      {children}
    </span>
  )
}
