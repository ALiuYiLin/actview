import { ScrollAreaScrollbar as RekaScrollAreaScrollbar } from '@actview/reka-ui/scroll-area'
import type { ScrollAreaScrollbarProps } from '@actview/reka-ui/scroll-area'

export function ScrollAreaScrollbar(props: ScrollAreaScrollbarProps) {
  const { class: className, ...rest } = props
  return (
    <RekaScrollAreaScrollbar
      {...rest}
      data-slot="scroll-area-scrollbar"
      class={['sd-scroll-area-scrollbar', className]}
    />
  )
}
