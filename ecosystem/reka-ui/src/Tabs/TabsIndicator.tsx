import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'actview'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useTabsContext } from './context'

export interface TabsIndicatorProps extends PrimitiveProps {}

interface IndicatorState {
  size: number | null
  thickness: number | null
  position: number | null
}

export function TabsIndicator(props: TabsIndicatorProps) {
  const {
    as = 'div',
    asChild = false,
    style,
    children,
    ...rest
  } = props

  const context = useTabsContext('TabsIndicator')
  const mounted = ref(false)
  const indicator = ref<IndicatorState>({
    size: null,
    thickness: null,
    position: null,
  })
  let observer: ResizeObserver | undefined
  const observed = new Set<Element>()

  const observeTabs = (list: HTMLElement): void => {
    if (!observer) return
    const tabs = [list, ...list.querySelectorAll<HTMLElement>('[role="tab"]')]
    for (const tab of tabs) {
      if (observed.has(tab)) continue
      observer.observe(tab)
      observed.add(tab)
    }
  }
  const updateIndicator = (): void => {
    const list = context.tabsList.value
    if (!list) return
    observeTabs(list)
    const active = list.querySelector<HTMLElement>(
      '[role="tab"][data-state="active"]',
    )
    const next: IndicatorState = active
      ? context.orientation.value === 'horizontal'
        ? {
            size: active.offsetWidth,
            thickness: active.offsetHeight,
            position: active.offsetLeft,
          }
        : {
            size: active.offsetHeight,
            thickness: active.offsetWidth,
            position: active.offsetTop,
          }
      : { size: null, thickness: null, position: null }
    if (
      next.size !== indicator.value.size ||
      next.thickness !== indicator.value.thickness ||
      next.position !== indicator.value.position
    ) {
      indicator.value = next
    }
  }

  onMounted(() => {
    mounted.value = true
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => updateIndicator())
    }
    nextTick(updateIndicator)
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = undefined
    observed.clear()
  })
  watch(
    [
      () => context.modelValue.value,
      () => context.orientation.value,
      () => context.dir.value,
      context.tabsList,
    ],
    () => {
      nextTick(updateIndicator)
    },
    { flush: 'post' },
  )

  const shouldRender = computed(
    () => mounted.value && typeof indicator.value.size === 'number',
  )
  const indicatorStyle = computed(() =>
    mergeStyle(style, {
      '--reka-tabs-indicator-size': `${indicator.value.size}px`,
      '--reka-tabs-indicator-thickness': `${indicator.value.thickness}px`,
      '--reka-tabs-indicator-position': `${indicator.value.position}px`,
    }),
  )

  return (
    <>
      {shouldRender.value ? (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          style={indicatorStyle.value}
        >
          {children}
        </Primitive>
      ) : null}
    </>
  )
}
