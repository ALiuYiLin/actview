import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  watch,
} from 'actview'
import type { ComputedRef, Ref } from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { createContext, useContext } from 'actview'
import { mergeStyle } from './merge'
import { Primitive } from './primitive'
import type { PrimitiveProps } from './primitive'

export type RovingOrientation = 'horizontal' | 'vertical'
export type RovingDirection = 'ltr' | 'rtl'

interface RovingItemRecord {
  id: string
  disabled: () => boolean
  active: () => boolean
}

interface RovingFocusContextValue {
  orientation: ComputedRef<RovingOrientation | undefined>
  dir: ComputedRef<RovingDirection>
  loop: ComputedRef<boolean>
  groupElement: Ref<HTMLElement | null>
  items: Ref<RovingItemRecord[]>
  effectiveTabStopId: ComputedRef<string | null>
  arrowNavigating: Ref<boolean>
  claimPreMountTabStop: (id: string, active: boolean) => boolean
  setTabStopId: (id: string | null) => void
  registerItem: (item: RovingItemRecord) => void
  unregisterItem: (item: RovingItemRecord) => void
}

const RovingFocusContext = createContext<RovingFocusContextValue | null>(null)

export interface RovingFocusGroupProps extends PrimitiveProps {
  orientation?: RovingOrientation
  dir?: RovingDirection
  loop?: boolean
  currentTabStopId?: string | null
  defaultCurrentTabStopId?: string
  onUpdateCurrentTabStopId?: (id: string | null) => void
  /** Whether no item will render `data-active`. Used for the pre-mount tab stop. */
  noActiveItem?: () => boolean
  children?: VNodeChildren
}

export const RovingFocusGroup = defineComponent(function RovingFocusGroup(
  props: RovingFocusGroupProps,
) {
  const internalTabStopId = ref<string | null>(
    props.defaultCurrentTabStopId ?? null,
  )
  const orientation = computed(() => props.orientation)
  const dir = computed<RovingDirection>(() => props.dir ?? 'ltr')
  const loop = computed(() => props.loop === true)
  const groupElement = ref<HTMLElement | null>(null)
  const items = ref<RovingItemRecord[]>([])
  const arrowNavigating = ref(false)
  let preMountTabStopId: string | null = null
  const claimPreMountTabStop = (id: string, active: boolean): boolean => {
    if (preMountTabStopId) return preMountTabStopId === id
    if (!active && props.noActiveItem?.() !== true) return false
    preMountTabStopId = id
    return true
  }

  const currentTabStopId = computed<string | null>(() =>
    props.currentTabStopId !== undefined
      ? props.currentTabStopId
      : internalTabStopId.value,
  )
  const effectiveTabStopId = computed<string | null>(() => {
    const current = currentTabStopId.value
    if (current) {
      const record = items.value.find((item) => item.id === current)
      if (record && !record.disabled()) return current
    }
    const enabled = items.value.filter((item) => !item.disabled())
    const active = enabled.find((item) => item.active())
    return active?.id ?? enabled[0]?.id ?? null
  })

  const setTabStopId = (id: string | null): void => {
    if (props.currentTabStopId !== undefined) {
      props.onUpdateCurrentTabStopId?.(id)
      return
    }
    internalTabStopId.value = id
    props.onUpdateCurrentTabStopId?.(id)
  }
  const registerItem = (item: RovingItemRecord): void => {
    items.value = [...items.value, item]
  }
  const unregisterItem = (item: RovingItemRecord): void => {
    items.value = items.value.filter((current) => current !== item)
  }

  const context: RovingFocusContextValue = {
    orientation,
    dir,
    loop,
    groupElement,
    items,
    effectiveTabStopId,
    arrowNavigating,
    claimPreMountTabStop,
    setTabStopId,
    registerItem,
    unregisterItem,
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      orientation: _orientation,
      dir: _dir,
      loop: _loop,
      currentTabStopId: _currentTabStopId,
      defaultCurrentTabStopId: _defaultCurrentTabStopId,
      onUpdateCurrentTabStopId: _onUpdateCurrentTabStopId,
      noActiveItem: _noActiveItem,
      style,
      children,
      ...rest
    } = props
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={groupElement}
        dir={dir.value}
        data-orientation={orientation.value}
        style={mergeStyle(style, 'outline:none')}
      >
        {children}
      </Primitive>
    )
    return createElement(RovingFocusContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'RovingFocusGroup')

export interface UseRovingFocusItemOptions {
  id?: string
  enabled?: () => boolean
  disabled?: () => boolean
  active?: () => boolean
}

export interface RovingFocusItemAttrs {
  'data-roving-item-id'?: string
  'data-disabled'?: '' | undefined
  'data-active'?: '' | undefined
  tabindex?: number
  onFocus?: () => void
  onKeyDown?: (event: KeyboardEvent) => void
  onMouseDown?: (event: MouseEvent) => void
}

function directionAwareKey(key: string, dir: RovingDirection): string {
  if (dir !== 'rtl') return key
  if (key === 'ArrowLeft') return 'ArrowRight'
  if (key === 'ArrowRight') return 'ArrowLeft'
  return key
}

export function useRovingFocusItem(options: UseRovingFocusItemOptions = {}) {
  const context = useContext(RovingFocusContext)
  const generatedId = useId()
  const id = options.id ?? generatedId
  const isEnabled = (): boolean =>
    !!context && (options.enabled?.() ?? true)
  const isDisabled = (): boolean => options.disabled?.() ?? false
  const record: RovingItemRecord = {
    id,
    disabled: isDisabled,
    active: () => options.active?.() ?? false,
  }
  const mounted = ref(false)
  const isPreMountTabStop = context
    ? isEnabled() &&
      !isDisabled() &&
      context.claimPreMountTabStop(id, options.active?.() ?? false)
    : false
  onMounted(() => {
    mounted.value = true
  })
  let registered = false

  const syncRegistration = (): void => {
    if (!context) return
    const shouldRegister = isEnabled()
    if (shouldRegister && !registered) {
      context.registerItem(record)
      registered = true
    } else if (!shouldRegister && registered) {
      context.unregisterItem(record)
      registered = false
    }
  }
  syncRegistration()
  if (context) {
    watch(
      () => options.enabled?.() ?? true,
      () => syncRegistration(),
      { flush: 'sync' },
    )
  }
  onBeforeUnmount(() => {
    if (context && registered) {
      context.unregisterItem(record)
      registered = false
    }
  })

  const handleFocus = (): void => {
    if (!context || !isEnabled() || isDisabled()) return
    context.setTabStopId(id)
  }
  const handleMouseDown = (event: MouseEvent): void => {
    if (context && isDisabled()) event.preventDefault()
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (!context || !isEnabled() || event.defaultPrevented) return
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    let key = directionAwareKey(event.key, context.dir.value)
    const orientation = context.orientation.value
    if (
      orientation === 'vertical' &&
      (key === 'ArrowLeft' || key === 'ArrowRight')
    ) {
      return
    }
    if (
      orientation === 'horizontal' &&
      (key === 'ArrowUp' || key === 'ArrowDown')
    ) {
      return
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
    const group = context.groupElement.value
    if (!group) return
    const elements = Array.from(
      group.querySelectorAll<HTMLElement>('[data-roving-item-id]'),
    ).filter((element) => {
      if (element.hasAttribute('data-disabled')) return false
      return !(element as HTMLButtonElement).disabled
    })
    const current = event.currentTarget as HTMLElement | null
    const index = current ? elements.indexOf(current) : -1
    if (index < 0) return
    let nextIndex = index
    if (intent === 'first') nextIndex = 0
    else if (intent === 'last') nextIndex = elements.length - 1
    else if (intent === 'next') {
      nextIndex = index + 1
      if (nextIndex >= elements.length) {
        if (!context.loop.value) return
        nextIndex = 0
      }
    } else {
      nextIndex = index - 1
      if (nextIndex < 0) {
        if (!context.loop.value) return
        nextIndex = elements.length - 1
      }
    }
    const target = elements[nextIndex]
    if (!target || target === current) return
    event.preventDefault()
    context.arrowNavigating.value = true
    target.focus({ preventScroll: true })
    void Promise.resolve().then(() => {
      context.arrowNavigating.value = false
    })
  }

  return {
    id,
    isArrowNavigating: (): boolean =>
      context?.arrowNavigating.value ?? false,
    attrs: (): RovingFocusItemAttrs =>
      context && isEnabled()
        ? {
            'data-roving-item-id': id,
            'data-disabled': isDisabled() ? '' : undefined,
            'data-active': record.active() ? '' : undefined,
            tabindex:
              mounted.value
                ? !isDisabled() && context.effectiveTabStopId.value === id
                  ? 0
                  : -1
                : isPreMountTabStop
                  ? 0
                  : -1,
            onFocus: handleFocus,
            onKeyDown: handleKeyDown,
            onMouseDown: handleMouseDown,
          }
        : { tabindex: undefined },
  }
}
