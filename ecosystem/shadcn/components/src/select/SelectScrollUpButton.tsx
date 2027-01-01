import { SelectScrollUpButton as RekaSelectScrollUpButton } from '@actview/reka-ui/select'
import type { SelectScrollUpButtonProps } from '@actview/reka-ui/select'

export function SelectScrollUpButton(props: SelectScrollUpButtonProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectScrollUpButton
      {...rest}
      data-slot="select-scroll-up-button"
      class={['sd-select-scroll-up-button', className]}
    />
  )
}
