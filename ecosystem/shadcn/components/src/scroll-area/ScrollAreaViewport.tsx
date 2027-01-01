import { ScrollAreaViewport as RekaScrollAreaViewport } from '@actview/reka-ui/scroll-area'
import type { ScrollAreaViewportProps } from '@actview/reka-ui/scroll-area'

export function ScrollAreaViewport(props: ScrollAreaViewportProps) {
  const { class: className, ...rest } = props
  return (
    <RekaScrollAreaViewport
      {...rest}
      data-slot="scroll-area-viewport"
      class={['sd-scroll-area-viewport', className]}
    />
  )
}
