import { SwitchRoot as RekaSwitch } from '@actview/reka-ui/switch'
import type { SwitchRootProps } from '@actview/reka-ui/switch'

export function Switch(props: SwitchRootProps<any, any>) {
  const { class: className, ...rest } = props
  return (
    <RekaSwitch
      {...rest}
      data-slot="switch"
      class={['sd-switch', className]}
    />
  )
}
