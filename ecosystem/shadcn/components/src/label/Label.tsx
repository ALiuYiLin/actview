import { Label as RekaLabel } from '@actview/reka-ui/label'
import type { LabelProps } from '@actview/reka-ui/label'

export function Label(props: LabelProps) {
  const { class: className, ...rest } = props
  return (
    <RekaLabel
      {...rest}
      data-slot="label"
      class={['sd-label', className]}
    />
  )
}
