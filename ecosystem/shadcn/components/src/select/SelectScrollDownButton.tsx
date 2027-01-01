import { SelectScrollDownButton as RekaSelectScrollDownButton } from '@actview/reka-ui/select'
import type { SelectScrollDownButtonProps } from '@actview/reka-ui/select'

export function SelectScrollDownButton(props: SelectScrollDownButtonProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectScrollDownButton
      {...rest}
      data-slot="select-scroll-down-button"
      class={['sd-select-scroll-down-button', className]}
    />
  )
}
