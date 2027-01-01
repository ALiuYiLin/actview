import { ProgressIndicator as RekaProgressIndicator } from '@actview/reka-ui/progress'
import type { ProgressIndicatorProps } from '@actview/reka-ui/progress'

export function ProgressIndicator(props: ProgressIndicatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaProgressIndicator
      {...rest}
      data-slot="progress-indicator"
      class={['sd-progress-indicator', className]}
    />
  )
}
