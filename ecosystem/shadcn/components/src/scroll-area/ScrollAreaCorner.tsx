import { ScrollAreaCorner as RekaScrollAreaCorner } from '@actview/reka-ui/scroll-area'
import type { ScrollAreaCornerProps } from '@actview/reka-ui/scroll-area'

export function ScrollAreaCorner(props: ScrollAreaCornerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaScrollAreaCorner
      {...rest}
      data-slot="scroll-area-corner"
      class={['sd-scroll-area-corner', className]}
    />
  )
}
