import { reactive, ref } from 'actview'
import { ListboxRoot } from '@actview/reka-ui/listbox'
import type { ListboxRootProps } from '@actview/reka-ui/listbox'
import { CommandContext } from './context'
import type { CommandContextValue } from './context'

export interface CommandProps extends ListboxRootProps {
  class?: any
}

export function Command(props: CommandProps) {
  const { class: className, children, ...rest } = props
  const search = ref('')
  const visibleItems = reactive(new Map<string, boolean>())
  const context: CommandContextValue = {
    search,
    visibleItems,
    setVisible(id, visible) {
      visibleItems.set(id, visible)
    },
    removeItem(id) {
      visibleItems.delete(id)
    },
  }
  return (
    <CommandContext.Provider value={context}>
      <ListboxRoot
        {...rest}
        highlightOnHover={props.highlightOnHover ?? true}
        data-slot="command"
        class={['sd-command', className]}
      >
        {children}
      </ListboxRoot>
    </CommandContext.Provider>
  )
}
