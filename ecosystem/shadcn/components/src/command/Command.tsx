import {
  computed,
  createContext,
  defineComponent,
  onBeforeUnmount,
  reactive,
  ref,
  useContext,
  useId,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type {
  ClassValue,
  Component, ComponentFunction,
  HTMLAttributes,
} from '@actview/jsx'
import type { Ref } from 'actview'
import {
  ListboxContent,
  ListboxFilter,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxRoot,
} from '@actview/reka-ui/listbox'
import type {
  ListboxFilterProps,
  ListboxGroupLabelProps,
  ListboxItemProps,
  ListboxRootProps,
} from '@actview/reka-ui/listbox'
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from '@actview/reka-ui/dialog'
import type { DialogRootProps } from '@actview/reka-ui/dialog'
import { VisuallyHidden } from '@actview/reka-ui/visually-hidden'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

interface CommandContextValue {
  search: Ref<string>
  visibleItems: Map<string, boolean>
  setVisible: (id: string, visible: boolean) => void
  removeItem: (id: string) => void
}

const CommandContext = createContext<CommandContextValue | null>(null)

function useCommand(name: string): CommandContextValue {
  const context = useContext(CommandContext)
  if (!context) {
    throw new Error(`[shadcn] ${name} must be used inside Command.`)
  }
  return context
}

export interface CommandProps extends ListboxRootProps {
  class?: any
}

export const Command = defineComponent(function Command(props: CommandProps) {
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

  return () => {
    const { class: className, children, ...rest } = props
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
}, 'Command')

export interface CommandInputProps extends ListboxFilterProps {
  class?: any
}

export const CommandInput = defineComponent(function CommandInput(
  props: CommandInputProps,
) {
  const context = useCommand('CommandInput')
  return () => {
    const {
      class: className,
      value: _value,
      modelValue,
      onUpdateModelValue,
      autoFocus,
      ...rest
    } = props
    return (
      <div data-slot="command-input-wrapper" class="sd-command-input-wrapper">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <ListboxFilter
          {...rest}
          modelValue={modelValue ?? context.search.value}
          onUpdateModelValue={(value: string) => {
            context.search.value = value
            onUpdateModelValue?.(value)
          }}
          autoFocus={autoFocus ?? true}
          data-slot="command-input"
          class={['sd-command-input', className]}
        />
      </div>
    )
  }
}, 'CommandInput')

export const CommandList = styled(ListboxContent, 'command-list')

export interface CommandEmptyProps extends HTMLAttributes {
  class?: any
}

export const CommandEmpty = defineComponent(function CommandEmpty(
  props: CommandEmptyProps,
) {
  const context = useCommand('CommandEmpty')
  const isEmpty = computed(() => {
    for (const visible of context.visibleItems.values()) {
      if (visible) return false
    }
    return true
  })

  return () => {
    if (!isEmpty.value) return null
    const { class: className, children, ...rest } = props
    return (
      <div {...rest} data-slot="command-empty" class={['sd-command-empty', className]}>
        {children}
      </div>
    )
  }
}, 'CommandEmpty')

export const CommandGroup = styled(ListboxGroup, 'command-group')

export interface CommandGroupLabelProps extends ListboxGroupLabelProps {
  class?: any
}

export const CommandGroupLabel = styled(
  ListboxGroupLabel,
  'command-group-label',
)

export interface CommandItemProps extends ListboxItemProps {
  class?: any
  keywords?: string
}

export const CommandItem = defineComponent(function CommandItem(
  props: CommandItemProps,
) {
  const context = useCommand('CommandItem')
  const id = useId()
  const visible = computed(() => {
    const query = context.search.value.trim().toLowerCase()
    if (!query) return true
    const text = `${String(props.value ?? '')} ${props.keywords ?? ''}`.toLowerCase()
    return text.includes(query)
  })

  watch(
    visible,
    (value) => {
      context.setVisible(id, value)
    },
    { immediate: true },
  )
  onBeforeUnmount(() => {
    context.removeItem(id)
  })

  return () => {
    const {
      class: className,
      children,
      value,
      disabled,
      onSelect,
      keywords: _keywords,
      ...rest
    } = props
    if (!visible.value) return null
    return (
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
    )
  }
}, 'CommandItem')

export interface CommandSeparatorProps extends HTMLAttributes {
  class?: any
}

export function CommandSeparator(props: CommandSeparatorProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      role="separator"
      data-slot="command-separator"
      class={['sd-command-separator', className]}
    >
      {children}
    </div>
  )
}

export interface CommandShortcutProps extends HTMLAttributes {
  class?: any
}

export function CommandShortcut(props: CommandShortcutProps) {
  const { class: className, children, ...rest } = props
  return (
    <span {...rest} data-slot="command-shortcut" class={['sd-command-shortcut', className]}>
      {children}
    </span>
  )
}

export interface CommandDialogProps extends Omit<DialogRootProps, 'children'> {
  class?: any
  title?: string
  description?: string
  children?: any
}

export const CommandDialog = defineComponent(function CommandDialog(
  props: CommandDialogProps,
) {
  return () => {
    const {
      class: className,
      children,
      title = '命令面板',
      description = '搜索并执行命令',
      ...rest
    } = props
    return (
      <DialogRoot {...rest}>
        <DialogPortal>
          <DialogOverlay
            data-slot="command-dialog-overlay"
            class="sd-command-dialog-overlay"
          />
          <DialogContent
            data-slot="command-dialog-content"
            class={['sd-command-dialog-content', className]}
          >
            <VisuallyHidden>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </VisuallyHidden>
            <Command>{children}</Command>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    )
  }
}, 'CommandDialog')
