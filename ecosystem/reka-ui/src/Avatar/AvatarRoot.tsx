import { defineComponent, ref } from 'actview'
import { createElement } from '@actview/jsx'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { AvatarContext } from './context'
import type {
  AvatarContextValue,
  ImageLoadingStatus,
} from './context'

export interface AvatarRootProps extends PrimitiveProps {}

export const AvatarRoot = defineComponent(function AvatarRoot(
  props: AvatarRootProps,
) {
  const imageLoadingStatus = ref<ImageLoadingStatus>('idle')
  const context: AvatarContextValue = { imageLoadingStatus }

  return () => {
    const { as = 'span', asChild = false, children, ...rest } = props
    const root = (
      <Primitive {...rest} as={as} asChild={asChild}>
        {children}
      </Primitive>
    )
    return createElement(AvatarContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'AvatarRoot')
