import { AvatarImage as RekaAvatarImage } from '@actview/reka-ui/avatar'
import type { AvatarImageProps } from '@actview/reka-ui/avatar'

export function AvatarImage(props: AvatarImageProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAvatarImage
      {...rest}
      data-slot="avatar-image"
      class={['sd-avatar-image', className]}
    />
  )
}
