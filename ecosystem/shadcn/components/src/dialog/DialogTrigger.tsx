import { DialogTrigger as RekaDialogTrigger } from '@actview/reka-ui/dialog'
import type { DialogTriggerProps } from '@actview/reka-ui/dialog'

export function DialogTrigger(props: DialogTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogTrigger
      {...rest}
      data-slot="dialog-trigger"
      class={['sd-dialog-trigger', className]}
    />
  )
}
