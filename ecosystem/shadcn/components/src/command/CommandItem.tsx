import { computed, onBeforeUnmount, useId, watch } from 'actview'
import { ListboxItem } from '@actview/reka-ui/listbox'
import type { ListboxItemProps } from '@actview/reka-ui/listbox'
import { useCommand } from './context'

export interface CommandItemProps extends ListboxItemProps {
  class?: any
  keywords?: string
}

export function CommandItem(props: CommandItemProps) {
  const {
    class: className,
    children,
    value,
    disabled,
    onSelect,
    keywords,
    ...rest
  } = props
  const context = useCommand('CommandItem')
  const id = useId()
  const visible = computed(() => {
    const query = context.search.value.trim().toLowerCase()
    if (!query) return true
    const text = `${String(value ?? '')} ${keywords ?? ''}`.toLowerCase()
    return text.includes(query)
  })
  watch(
    visible,
    (isVisible) => {
      context.setVisible(id, isVisible)
    },
    { immediate: true },
  )
  onBeforeUnmount(() => {
    context.removeItem(id)
  })
  return (
    <>
      {!visible.value ? null : (
        <ListboxItem
          {...rest}
          value={value}
          disabled={disabled}
          onSelect={(event: any) => {
            onSelect?.(event)
            if (!event.defaultPrevented) {
              context.search.value = ''
            }
          }}
          data-slot="command-item"
          class={['sd-command-item', className]}
        >
          {children}
        </ListboxItem>
      )}
    </>
  )
}
