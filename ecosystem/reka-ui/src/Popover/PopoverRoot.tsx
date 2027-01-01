import {
  computed,
  defineComponent,
  ref,
  useId,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { PopperRoot } from '../internal/popper'
import { useControllableState } from '../internal/state'
import { PopoverContext } from './context'
import type { PopoverContextValue } from './context'

export interface PopoverRootScope {
  open: boolean
  close: () => void
}

export interface PopoverRootProps {
  open?: boolean
  defaultOpen?: boolean
  modal?: boolean
  unmountOnHide?: boolean
  onOpenChange?: (open: boolean) => void
  children?: VNodeChildren | ((scope: PopoverRootScope) => any)
}

export const PopoverRoot = defineComponent(function PopoverRoot(
  props: PopoverRootProps,
) {
  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (value) => props.onOpenChange?.(value),
  })
  const modal = computed(() => props.modal === true)
  const unmountOnHide = computed(() => props.unmountOnHide !== false)
  const baseId = useId()
  const generatedTriggerId = `${baseId}-popover-trigger`
  const generatedContentId = `${baseId}-popover-content`
  const triggerId = ref(generatedTriggerId)
  const contentId = ref(generatedContentId)
  const triggerElement = ref<HTMLElement | null>(null)
  const hasCustomAnchor = ref(false)
  const context: PopoverContextValue = {
    open,
    modal,
    unmountOnHide,
    onOpenChange: (value) => {
      open.value = value
    },
    triggerElement,
    hasCustomAnchor,
    triggerId,
    contentId,
    generatedTriggerId,
    generatedContentId,
  }

  return () => {
    const content =
      typeof props.children === 'function'
        ? props.children({
            open: open.value,
            close: () => {
              open.value = false
            },
          })
        : props.children
    return createElement(PopoverContext.Provider, {
      value: context,
      children: createElement(PopperRoot, { children: content }),
    })
  }
}, 'PopoverRoot')
