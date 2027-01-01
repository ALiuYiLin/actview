import { ListboxFilter } from '@actview/reka-ui/listbox'
import type { ListboxFilterProps } from '@actview/reka-ui/listbox'
import { useCommand } from './context'

export interface CommandInputProps extends ListboxFilterProps {
  class?: any
}

export function CommandInput(props: CommandInputProps) {
  const {
    class: className,
    value: _value,
    modelValue,
    onUpdateModelValue,
    autoFocus,
    ...rest
  } = props
  const context = useCommand('CommandInput')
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
