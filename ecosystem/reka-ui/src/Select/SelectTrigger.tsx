import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import type { ReferenceElement } from '@floating-ui/dom'
import { getActiveElement } from '../internal/dom'
import { mergeEventHandlers } from '../internal/merge'
import { usePopperAnchor } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  createTypeahead,
  getNextTypeaheadMatch,
} from '../internal/typeahead'
import { useSelectRootContext } from './context'
import {
  OPEN_KEYS,
  shouldShowPlaceholder,
  valueComparator,
} from './utils'

export interface SelectTriggerProps extends PrimitiveProps {
  disabled?: boolean
  reference?: ReferenceElement
}

export const SelectTrigger = defineComponent(function SelectTrigger(
  props: SelectTriggerProps,
) {
  const root = useSelectRootContext('SelectTrigger')
  const elementRef = ref<HTMLElement | null>(null)
  const typeahead = createTypeahead()
  let openedFromPointerDown = false

  watch(
    elementRef,
    (element) => {
      root.triggerElement.value = element
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (root.triggerElement.value === elementRef.value) {
      root.triggerElement.value = null
    }
    typeahead.reset()
  })
  usePopperAnchor(elementRef, () => props.reference)

  const isDisabled = computed(
    () => root.disabled.value || props.disabled === true,
  )

  const selectTypeaheadMatch = (event: KeyboardEvent): void => {
    if (isDisabled.value || root.multiple.value) return
    const items = root.options.value.filter((item) => !item.disabled())
    const selected = items.find((item) =>
      valueComparator(root.modelValue.value, item.value, root.by),
    )
    const search = typeahead.push(event.key)
    const match = getNextTypeaheadMatch(
      items,
      search,
      selected,
      (item) => item.textContent().trim(),
    )
    if (match) {
      if (match.typeaheadSelect) match.typeaheadSelect(event)
      else root.onValueChange(match.value)
    }
  }
  const highlightTypeaheadMatch = (key: string): void => {
    const items = root.options.value.filter(
      (item) => !item.disabled() && !!item.element(),
    )
    const active = getActiveElement()
    const current = items.find((item) => item.element() === active)
    const search = typeahead.push(key)
    const match = getNextTypeaheadMatch(
      items,
      search,
      current,
      (item) => item.textContent().trim(),
    )
    const element = match?.element()
    if (element) element.focus()
  }

  const handleOpen = (): void => {
    if (isDisabled.value) return
    root.onOpenChange(true)
    typeahead.reset()
  }
  const handlePointerOpen = (event: PointerEvent): void => {
    handleOpen()
    root.triggerPointerDownPosRef.value = {
      x: Math.round(event.pageX ?? 0),
      y: Math.round(event.pageY ?? 0),
    }
  }
  const isPlainLeftClick = (event: MouseEvent): boolean =>
    event.button === 0 && event.ctrlKey === false

  const handlePointerDown = (event: PointerEvent): void => {
    if (event.defaultPrevented) return
    if (event.pointerType === 'touch') {
      event.preventDefault()
      return
    }
    const target = event.target as HTMLElement | null
    if (
      target &&
      typeof target.hasPointerCapture === 'function' &&
      target.hasPointerCapture(event.pointerId) &&
      typeof target.releasePointerCapture === 'function'
    ) {
      target.releasePointerCapture(event.pointerId)
    }
    if (isPlainLeftClick(event)) {
      handlePointerOpen(event)
      openedFromPointerDown = true
    }
  }
  const handleMouseDown = (event: MouseEvent): void => {
    if (event.defaultPrevented) return
    // Prevent the trigger from stealing focus from the active item after
    // opening. `pointerdown` cannot preventDefault here because that would
    // suppress the compatibility mouse events.
    if (isPlainLeftClick(event)) event.preventDefault()
  }
  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) {
      openedFromPointerDown = false
      return
    }
    if (!openedFromPointerDown) {
      ;(event.currentTarget as HTMLElement | null)?.focus()
    }
    openedFromPointerDown = false
  }
  const handlePointerUp = (event: PointerEvent): void => {
    if (event.defaultPrevented) return
    event.preventDefault()
    if (event.pointerType === 'touch') handlePointerOpen(event)
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return
    const isTypingAhead = typeahead.get() !== ''
    const isModifierKey = event.ctrlKey || event.altKey || event.metaKey
    if (!isModifierKey && event.key.length === 1) {
      if (root.open.value) highlightTypeaheadMatch(event.key)
      else selectTypeaheadMatch(event)
    }
    if (isTypingAhead && event.key === ' ') return
    if (OPEN_KEYS.includes(event.key)) {
      handleOpen()
      event.preventDefault()
    }
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      disabled: _disabled,
      reference: _reference,
      children,
      onClick,
      onPointerDown,
      onMouseDown,
      onPointerUp,
      onKeyDown,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        role="combobox"
        type={as === 'button' ? 'button' : undefined}
        aria-controls={root.open.value ? root.contentId.value : undefined}
        aria-expanded={root.open.value}
        aria-required={root.required.value ? true : undefined}
        aria-autocomplete="none"
        disabled={isDisabled.value ? true : undefined}
        dir={root.dir.value}
        data-state={root.open.value ? 'open' : 'closed'}
        data-disabled={isDisabled.value ? '' : undefined}
        data-placeholder={
          shouldShowPlaceholder(root.modelValue.value) ? '' : undefined
        }
        onClick={mergeEventHandlers(onClick, handleClick)}
        onPointerDown={mergeEventHandlers(onPointerDown, handlePointerDown)}
        onMouseDown={mergeEventHandlers(onMouseDown, handleMouseDown)}
        onPointerUp={mergeEventHandlers(onPointerUp, handlePointerUp)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {children}
      </Primitive>
    )
  }
}, 'SelectTrigger')
