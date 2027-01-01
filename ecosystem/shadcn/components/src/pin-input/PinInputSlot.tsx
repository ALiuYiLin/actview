import { PinInputInput as RekaPinInputSlot } from '@actview/reka-ui/pin-input'
import type { PinInputInputProps } from '@actview/reka-ui/pin-input'

export function PinInputSlot(props: PinInputInputProps) {
  const { class: className, ...rest } = props
  return (
    <RekaPinInputSlot
      {...rest}
      data-slot="pin-input-slot"
      class={['sd-pin-input-slot', className]}
    />
  )
}
