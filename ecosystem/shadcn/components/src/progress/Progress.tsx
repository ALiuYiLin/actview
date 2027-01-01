import { ProgressRoot as RekaProgress } from '@actview/reka-ui/progress'
import type { ProgressRootProps } from '@actview/reka-ui/progress'

export function Progress(props: ProgressRootProps) {
  const { class: className, ...rest } = props
  return (
    <RekaProgress
      {...rest}
      data-slot="progress"
      class={['sd-progress', className]}
    />
  )
}
