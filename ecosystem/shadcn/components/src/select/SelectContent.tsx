import { SelectContent as RekaSelectContent } from '@actview/reka-ui/select'
import type { SelectContentProps } from '@actview/reka-ui/select'

export function SelectContent(props: SelectContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectContent
      {...rest}
      data-slot="select-content"
      class={['sd-select-content', className]}
    />
  )
}
