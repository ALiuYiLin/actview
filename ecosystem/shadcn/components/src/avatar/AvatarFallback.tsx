import { AvatarFallback as RekaAvatarFallback } from '@actview/reka-ui/avatar'
import type { AvatarFallbackProps } from '@actview/reka-ui/avatar'

export function AvatarFallback(props: AvatarFallbackProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAvatarFallback
      {...rest}
      data-slot="avatar-fallback"
      class={['sd-avatar-fallback', className]}
    />
  )
}
