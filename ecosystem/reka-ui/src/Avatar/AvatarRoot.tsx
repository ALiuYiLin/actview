import { ref } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { AvatarContext } from './context'
import type {
  AvatarContextValue,
  ImageLoadingStatus,
} from './context'

export interface AvatarRootProps extends PrimitiveProps {}

export function AvatarRoot(props: AvatarRootProps) {
  const { as = 'span', asChild = false, children, ...rest } = props
  const imageLoadingStatus = ref<ImageLoadingStatus>('idle')
  const context: AvatarContextValue = { imageLoadingStatus }

  return (
    <AvatarContext.Provider value={context}>
      <Primitive {...rest} as={as} asChild={asChild}>
        {children}
      </Primitive>
    </AvatarContext.Provider>
  )
}
