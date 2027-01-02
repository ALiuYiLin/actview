import { PinInputRoot as RekaPinInput } from '@actview/reka-ui/pin-input'
import type {
  PinInputRootProps,
  PinInputType,
} from '@actview/reka-ui/pin-input'

export function PinInput(props: PinInputRootProps<PinInputType>) {
  const { class: className, ...rest } = props
  return (
    <RekaPinInput
      {...rest}
      data-slot="pin-input"
      class={['sd-pin-input', className]}
    />
  )
}
