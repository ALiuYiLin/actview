import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction, HTMLAttributes } from '@actview/jsx'
import { MenubarArrow as RekaMenubarArrow, MenubarCheckboxItem as RekaMenubarCheckboxItem, MenubarContent as RekaMenubarContent, MenubarGroup as RekaMenubarGroup, MenubarItem as RekaMenubarItem, MenubarItemIndicator as RekaMenubarItemIndicator, MenubarLabel as RekaMenubarLabel, MenubarMenu as RekaMenubarMenu, MenubarPortal as RekaMenubarPortal, MenubarRadioGroup as RekaMenubarRadioGroup, MenubarRadioItem as RekaMenubarRadioItem, MenubarRoot as RekaMenubarRoot, MenubarSeparator as RekaMenubarSeparator, MenubarSub as RekaMenubarSub, MenubarSubContent as RekaMenubarSubContent, MenubarSubTrigger as RekaMenubarSubTrigger, MenubarTrigger as RekaMenubarTrigger } from '@actview/reka-ui/menubar'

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
  MenubarArrowProps,
  MenubarCheckboxItemProps,
  MenubarContentProps,
  MenubarGroupProps,
  MenubarItemIndicatorProps,
  MenubarItemProps,
  MenubarLabelProps,
  MenubarMenuProps,
  MenubarPortalProps,
  MenubarRadioGroupProps,
  MenubarRadioItemProps,
  MenubarRootProps as MenubarProps,
  MenubarSeparatorProps,
  MenubarSubContentProps,
  MenubarSubProps,
  MenubarSubTriggerProps,
  MenubarTriggerProps,
} from '@actview/reka-ui/menubar'

export const Menubar = styled(RekaMenubarRoot, 'menubar')
export const MenubarMenu = styled(RekaMenubarMenu, 'menubar-menu')
export const MenubarPortal = RekaMenubarPortal
export const MenubarSub = RekaMenubarSub
export const MenubarTrigger = styled(RekaMenubarTrigger, 'menubar-trigger')
export const MenubarContent = styled(RekaMenubarContent, 'menubar-content')
export const MenubarItem = styled(RekaMenubarItem, 'menubar-item')
export const MenubarGroup = styled(RekaMenubarGroup, 'menubar-group')
export const MenubarLabel = styled(RekaMenubarLabel, 'menubar-label')
export const MenubarSeparator = styled(RekaMenubarSeparator, 'menubar-separator')
export const MenubarCheckboxItem = styled(RekaMenubarCheckboxItem, 'menubar-checkbox-item')
export const MenubarRadioGroup = styled(RekaMenubarRadioGroup, 'menubar-radio-group')
export const MenubarRadioItem = styled(RekaMenubarRadioItem, 'menubar-radio-item')
export const MenubarItemIndicator = styled(RekaMenubarItemIndicator, 'menubar-item-indicator')
export const MenubarSubTrigger = styled(RekaMenubarSubTrigger, 'menubar-sub-trigger')
export const MenubarSubContent = styled(RekaMenubarSubContent, 'menubar-sub-content')
export const MenubarArrow = styled(RekaMenubarArrow, 'menubar-arrow')

export function MenubarShortcut(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <span {...rest} data-slot="menubar-shortcut" class={['sd-menubar-shortcut', className]}>
      {children}
    </span>
  )
}
