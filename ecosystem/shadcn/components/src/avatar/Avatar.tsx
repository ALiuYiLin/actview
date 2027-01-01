import { AvatarRoot as RekaAvatar } from '@actview/reka-ui/avatar'
import type { AvatarRootProps } from '@actview/reka-ui/avatar'

export function Avatar(props: AvatarRootProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAvatar
      {...rest}
      data-slot="avatar"
      class={['sd-avatar', className]}
    />
  )
}
