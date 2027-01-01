import { computed } from 'actview'
import type { HTMLAttributes } from '@actview/jsx'
import { useCommand } from './context'

export interface CommandEmptyProps extends HTMLAttributes {
  class?: any
}

export function CommandEmpty(props: CommandEmptyProps) {
  const { class: className, children, ...rest } = props
  const context = useCommand('CommandEmpty')
  const isEmpty = computed(() => {
    for (const visible of context.visibleItems.values()) {
      if (visible) return false
    }
    return true
  })
  return (
    <>
      {!isEmpty.value ? null : (
        <div
          {...rest}
          data-slot="command-empty"
          class={['sd-command-empty', className]}
        >
          {children}
        </div>
      )}
    </>
  )
}
