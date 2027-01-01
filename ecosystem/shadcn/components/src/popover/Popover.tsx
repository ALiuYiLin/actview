import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction, HTMLAttributes } from '@actview/jsx'
import { PopoverAnchor as RekaPopoverAnchor, PopoverArrow as RekaPopoverArrow, PopoverClose as RekaPopoverClose, PopoverContent as RekaPopoverContent, PopoverPortal as RekaPopoverPortal, PopoverRoot, PopoverTrigger as RekaPopoverTrigger } from '@actview/reka-ui/popover'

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
  PopoverAnchorProps,
  PopoverArrowProps,
  PopoverCloseProps,
  PopoverContentProps,
  PopoverPortalProps,
  PopoverRootProps as PopoverProps,
  PopoverTriggerProps,
} from '@actview/reka-ui/popover'
export const Popover = PopoverRoot
export const PopoverPortal = RekaPopoverPortal
export const PopoverAnchor = styled(RekaPopoverAnchor, 'popover-anchor')
export const PopoverTrigger = styled(RekaPopoverTrigger, 'popover-trigger')
export const PopoverContent = styled(RekaPopoverContent, 'popover-content')
export const PopoverArrow = styled(RekaPopoverArrow, 'popover-arrow')
export const PopoverClose = styled(RekaPopoverClose, 'popover-close')

export function PopoverHeader(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="popover-header" class={['sd-popover-header', className]}>
      {children}
    </div>
  )
}

export function PopoverTitle(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="popover-title" class={['sd-popover-title', className]}>
      {children}
    </div>
  )
}

export function PopoverDescription(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="popover-description" class={['sd-popover-description', className]}>
      {children}
    </div>
  )
}
