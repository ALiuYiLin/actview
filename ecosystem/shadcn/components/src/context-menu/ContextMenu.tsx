import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction, HTMLAttributes } from '@actview/jsx'
import { ContextMenuArrow as RekaContextMenuArrow, ContextMenuCheckboxItem as RekaContextMenuCheckboxItem, ContextMenuContent as RekaContextMenuContent, ContextMenuGroup as RekaContextMenuGroup, ContextMenuItem as RekaContextMenuItem, ContextMenuItemIndicator as RekaContextMenuItemIndicator, ContextMenuLabel as RekaContextMenuLabel, ContextMenuPortal as RekaContextMenuPortal, ContextMenuRadioGroup as RekaContextMenuRadioGroup, ContextMenuRadioItem as RekaContextMenuRadioItem, ContextMenuRoot, ContextMenuSeparator as RekaContextMenuSeparator, ContextMenuSub as RekaContextMenuSub, ContextMenuSubContent as RekaContextMenuSubContent, ContextMenuSubTrigger as RekaContextMenuSubTrigger, ContextMenuTrigger as RekaContextMenuTrigger } from '@actview/reka-ui/context-menu'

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
  ContextMenuArrowProps,
  ContextMenuCheckboxItemProps,
  ContextMenuContentProps,
  ContextMenuGroupProps,
  ContextMenuItemIndicatorProps,
  ContextMenuItemProps,
  ContextMenuLabelProps,
  ContextMenuPortalProps,
  ContextMenuRadioGroupProps,
  ContextMenuRadioItemProps,
  ContextMenuRootProps as ContextMenuProps,
  ContextMenuSeparatorProps,
  ContextMenuSubContentProps,
  ContextMenuSubProps,
  ContextMenuSubTriggerProps,
  ContextMenuTriggerProps,
} from '@actview/reka-ui/context-menu'

export const ContextMenu = ContextMenuRoot
export const ContextMenuPortal = RekaContextMenuPortal
export const ContextMenuSub = RekaContextMenuSub
export const ContextMenuTrigger = styled(RekaContextMenuTrigger, 'context-menu-trigger')
export const ContextMenuContent = styled(RekaContextMenuContent, 'context-menu-content')
export const ContextMenuItem = styled(RekaContextMenuItem, 'context-menu-item')
export const ContextMenuGroup = styled(RekaContextMenuGroup, 'context-menu-group')
export const ContextMenuLabel = styled(RekaContextMenuLabel, 'context-menu-label')
export const ContextMenuSeparator = styled(RekaContextMenuSeparator, 'context-menu-separator')
export const ContextMenuCheckboxItem = styled(RekaContextMenuCheckboxItem, 'context-menu-checkbox-item')
export const ContextMenuRadioGroup = styled(RekaContextMenuRadioGroup, 'context-menu-radio-group')
export const ContextMenuRadioItem = styled(RekaContextMenuRadioItem, 'context-menu-radio-item')
export const ContextMenuItemIndicator = styled(RekaContextMenuItemIndicator, 'context-menu-item-indicator')
export const ContextMenuSubTrigger = styled(RekaContextMenuSubTrigger, 'context-menu-sub-trigger')
export const ContextMenuSubContent = styled(RekaContextMenuSubContent, 'context-menu-sub-content')
export const ContextMenuArrow = styled(RekaContextMenuArrow, 'context-menu-arrow')

export function ContextMenuShortcut(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <span {...rest} data-slot="context-menu-shortcut" class={['sd-context-menu-shortcut', className]}>
      {children}
    </span>
  )
}
