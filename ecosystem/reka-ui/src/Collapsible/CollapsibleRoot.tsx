import {
  computed,
  ref,
  useId,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { CollapsibleContext } from './context'
import type { CollapsibleContextValue } from './context'

export interface CollapsibleRootScope {
  open: boolean
}

export interface CollapsibleRootProps extends PrimitiveProps {
  open?: boolean
  defaultOpen?: boolean
  disabled?: boolean
  /** Defaults to true; false keeps the content mounted and hidden. */
  unmountOnHide?: boolean
  onOpenChange?: (open: boolean) => void
  children?: VNodeChildren | ((scope: CollapsibleRootScope) => any)
}

export function CollapsibleRoot(props: CollapsibleRootProps) {
  const {
    as = 'div',
    asChild = false,
    open: _open,
    defaultOpen: _defaultOpen,
    disabled: _disabled,
    unmountOnHide: _unmountOnHide,
    onOpenChange: _onOpenChange,
    children,
    ...rest
  } = props

  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (value) => props.onOpenChange?.(value),
  })
  const disabled = computed(() => props.disabled === true)
  const unmountOnHide = computed(() => props.unmountOnHide !== false)
  const generatedContentId = `${useId()}-collapsible-content`
  const contentId = ref(generatedContentId)
  const context: CollapsibleContextValue = {
    generatedContentId,
    contentId,
    open,
    disabled,
    unmountOnHide,
    toggle: () => {
      if (disabled.value) return
      open.value = !open.value
    },
  }

  return (
    <CollapsibleContext.Provider value={context}>
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        data-state={open.value ? 'open' : 'closed'}
        data-disabled={disabled.value ? '' : undefined}
      >
        {typeof children === 'function'
          ? children({ open: open.value })
          : children}
      </Primitive>
    </CollapsibleContext.Provider>
  )
}
