import { SwitchThumb as RekaSwitchThumb } from '@actview/reka-ui/switch'
import type { SwitchThumbProps } from '@actview/reka-ui/switch'

export function SwitchThumb(props: SwitchThumbProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSwitchThumb
      {...rest}
      data-slot="switch-thumb"
      class={['sd-switch-thumb', className]}
    />
  )
}
