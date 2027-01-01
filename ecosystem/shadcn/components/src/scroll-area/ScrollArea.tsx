import { ScrollAreaRoot as RekaScrollArea } from '@actview/reka-ui/scroll-area'
import type { ScrollAreaRootProps } from '@actview/reka-ui/scroll-area'

export function ScrollArea(props: ScrollAreaRootProps) {
  const { class: className, ...rest } = props
  return (
    <RekaScrollArea
      {...rest}
      data-slot="scroll-area"
      class={['sd-scroll-area', className]}
    />
  )
}
