import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import {
  AvatarFallback as RekaAvatarFallback,
  AvatarImage as RekaAvatarImage,
  AvatarRoot,
} from '@actview/reka-ui/avatar'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

export type { AvatarFallbackProps, AvatarImageProps, AvatarRootProps as AvatarProps } from '@actview/reka-ui/avatar'
export const Avatar = styled(AvatarRoot, 'avatar')
export const AvatarImage = styled(RekaAvatarImage, 'avatar-image')
export const AvatarFallback = styled(RekaAvatarFallback, 'avatar-fallback')
