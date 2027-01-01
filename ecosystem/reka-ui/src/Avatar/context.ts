import { createContext, useContext } from 'actview'
import type { Ref } from 'actview'

export type ImageLoadingStatus = 'idle' | 'loading' | 'loaded' | 'error'

export interface AvatarContextValue {
  imageLoadingStatus: Ref<ImageLoadingStatus>
}

export const AvatarContext = createContext<AvatarContextValue | null>(null)

export function useAvatarContext(name = 'Avatar'): AvatarContextValue {
  const context = useContext(AvatarContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside AvatarRoot.`)
  }
  return context
}
