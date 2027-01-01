import { ScrollAreaThumb as RekaScrollAreaThumb } from '@actview/reka-ui/scroll-area'
import type { ScrollAreaThumbProps } from '@actview/reka-ui/scroll-area'

export function ScrollAreaThumb(props: ScrollAreaThumbProps) {
  const { class: className, ...rest } = props
  return (
    <RekaScrollAreaThumb
      {...rest}
      data-slot="scroll-area-thumb"
      class={['sd-scroll-area-thumb', className]}
    />
  )
}
