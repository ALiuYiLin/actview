import { computed, defineComponent, ref, useId, watch } from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { getActiveElement } from '../internal/dom'
import { useControllableState } from '../internal/state'
import { DialogContext } from './context'
import type { DialogContextValue } from './context'

export interface DialogRootScope {
  open: boolean
  close: () => void
}

export interface DialogRootProps {
  /** Controlled open state. */
  open?: boolean
  /** Initially open state for an uncontrolled dialog. */
  defaultOpen?: boolean
  /** Modal dialogs trap focus, hide the page from assistive tech and lock scrolling. */
  modal?: boolean
  /** Keep content mounted and hidden after closing instead of unmounting it. */
  unmountOnHide?: boolean
  /** Called with the next requested open state. */
  onOpenChange?: (open: boolean) => void
  children?: VNodeChildren | ((scope: DialogRootScope) => any)
}

export const DialogRoot = defineComponent(function DialogRoot(
  props: DialogRootProps,
) {
  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (value) => props.onOpenChange?.(value),
  })
  const modal = computed(() => props.modal !== false)
  const unmountOnHide = computed(() => props.unmountOnHide !== false)
  const baseId = useId()
  const generatedContentId = `${baseId}-dialog-content`
  const generatedTitleId = `${baseId}-dialog-title`
  const generatedDescriptionId = `${baseId}-dialog-description`
  const contentId = ref(generatedContentId)
  const titleId = ref(generatedTitleId)
  const descriptionId = ref(generatedDescriptionId)
  const triggerElement = ref<HTMLElement | null>(null)
  const contentElement = ref<HTMLElement | null>(null)
  const previouslyFocused = ref<HTMLElement | null>(null)
  const closeReason = ref<DialogContextValue['closeReason']['value']>('programmatic')

  const setOpen = (value: boolean, reason: DialogContextValue['closeReason']['value'] = 'programmatic'): void => {
    if (!value) closeReason.value = reason
    open.value = value
  }
  const close = (reason: DialogContextValue['closeReason']['value'] = 'programmatic'): void => {
    setOpen(false, reason)
  }

  const context: DialogContextValue = {
    generatedContentId,
    generatedTitleId,
    generatedDescriptionId,
    contentId,
    titleId,
    descriptionId,
    open,
    modal,
    unmountOnHide,
    setOpen,
    close,
    closeReason,
    triggerElement,
    contentElement,
    previouslyFocused,
  }

  watch(
    open,
    (isOpen, wasOpen) => {
      if (!isOpen || wasOpen) return
      if (typeof document === 'undefined') return
      const active = getActiveElement(document)
      const content = contentElement.value
      if (
        active &&
        active !== document.body &&
        !(content && content.contains(active))
      ) {
        previouslyFocused.value = active as HTMLElement
      }
    },
    { flush: 'sync' },
  )

  return () => {
    const children =
      typeof props.children === 'function'
        ? props.children({ open: open.value, close: () => close('trigger') })
        : props.children
    return createElement(DialogContext.Provider, {
      value: context,
      children,
    })
  }
}, 'DialogRoot')
