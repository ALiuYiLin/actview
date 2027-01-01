import {
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useTabsContext } from './context'

export interface TabsListProps extends PrimitiveProps {
  /** Wrap arrow navigation from the last tab to the first and vice versa. */
  loop?: boolean
}

function isDisabledTab(element: HTMLElement): boolean {
  return (
    (element as HTMLButtonElement).disabled === true ||
    element.getAttribute('aria-disabled') === 'true'
  )
}

export const TabsList = defineComponent(function TabsList(
  props: TabsListProps,
) {
  const context = useTabsContext('TabsList')
  const listElement = ref<HTMLElement | null>(null)

  watch(
    listElement,
    (element) => {
      context.tabsList.value = element as HTMLElement | null
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    context.tabsList.value = null
  })

  const handleKeyDown = (event: KeyboardEvent): void => {
    const list = listElement.value
    if (!list || event.defaultPrevented) return
    const target = event.target as Element | null
    const current = target?.closest?.('[role="tab"]') as HTMLElement | null
    if (!current || !list.contains(current)) return
    if (isDisabledTab(current)) return

    let key = event.key
    if (
      context.orientation.value === 'vertical' &&
      (key === 'ArrowLeft' || key === 'ArrowRight')
    ) {
      return
    }
    if (
      context.orientation.value === 'horizontal' &&
      (key === 'ArrowUp' || key === 'ArrowDown')
    ) {
      return
    }
    if (context.dir.value === 'rtl') {
      if (key === 'ArrowLeft') key = 'ArrowRight'
      else if (key === 'ArrowRight') key = 'ArrowLeft'
    }
    const intent =
      key === 'ArrowLeft' || key === 'ArrowUp'
        ? 'prev'
        : key === 'ArrowRight' || key === 'ArrowDown'
          ? 'next'
          : key === 'Home' || key === 'PageUp'
            ? 'first'
            : key === 'End' || key === 'PageDown'
              ? 'last'
              : undefined
    if (!intent) return

    const tabs = Array.from(
      list.querySelectorAll<HTMLElement>('[role="tab"]'),
    ).filter((tab) => !isDisabledTab(tab))
    if (tabs.length === 0) return
    const index = tabs.indexOf(current)
    if (index < 0) return

    let nextIndex = index
    const loop = props.loop !== false
    if (intent === 'first') nextIndex = 0
    else if (intent === 'last') nextIndex = tabs.length - 1
    else if (intent === 'next') {
      nextIndex = index + 1
      if (nextIndex >= tabs.length) {
        if (!loop) return
        nextIndex = 0
      }
    } else {
      nextIndex = index - 1
      if (nextIndex < 0) {
        if (!loop) return
        nextIndex = tabs.length - 1
      }
    }
    if (nextIndex === index && (intent === 'next' || intent === 'prev')) return
    event.preventDefault()
    tabs[nextIndex].focus()
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      loop: _loop,
      children,
      onKeyDown,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={listElement}
        role="tablist"
        aria-orientation={context.orientation.value}
        data-orientation={context.orientation.value}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {children}
      </Primitive>
    )
  }
}, 'TabsList')
