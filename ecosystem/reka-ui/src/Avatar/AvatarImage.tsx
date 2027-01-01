import {
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'actview'
import { mergeEventHandlers, mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useAvatarContext } from './context'
import type { ImageLoadingStatus } from './context'

export interface AvatarImageProps extends PrimitiveProps {
  src: string
  referrerPolicy?: string
  crossOrigin?: string
  onLoadingStatusChange?: (status: ImageLoadingStatus) => void
}

export const AvatarImage = defineComponent(function AvatarImage(
  props: AvatarImageProps,
) {
  const context = useAvatarContext('AvatarImage')
  const imageLoadingStatus = ref<ImageLoadingStatus>('idle')
  const imageElement = ref<HTMLImageElement | null>(null)
  const mounted = ref(false)

  const updateFromImage = (): void => {
    if (!mounted.value) return
    const image = imageElement.value
    if (!image) return
    if (!props.src) {
      imageLoadingStatus.value = 'error'
      return
    }
    imageLoadingStatus.value = 'loading'
    if (image.complete) {
      imageLoadingStatus.value = image.naturalWidth > 0 ? 'loaded' : 'error'
    }
  }
  const handleLoad = (): void => {
    if (mounted.value) imageLoadingStatus.value = 'loaded'
  }
  const handleError = (): void => {
    if (mounted.value) imageLoadingStatus.value = 'error'
  }

  onMounted(() => {
    mounted.value = true
    updateFromImage()
  })
  watch(
    [() => props.src, imageElement],
    () => updateFromImage(),
    { immediate: true, flush: 'post' },
  )
  watch(
    imageLoadingStatus,
    (status) => {
      props.onLoadingStatusChange?.(status)
      if (status !== 'idle') {
        context.imageLoadingStatus.value = status
      }
    },
    { immediate: true },
  )
  onBeforeUnmount(() => {
    context.imageLoadingStatus.value = 'idle'
  })

  return () => {
    const {
      as = 'img',
      asChild = false,
      src,
      referrerPolicy,
      crossOrigin,
      onLoadingStatusChange: _onLoadingStatusChange,
      onLoad,
      onError,
      style,
      children,
      ...rest
    } = props
    const imageStyle = mergeStyle(
      style,
      imageLoadingStatus.value === 'loaded'
        ? undefined
        : 'display:none',
    )
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={imageElement}
        role="img"
        src={src}
        referrerpolicy={referrerPolicy}
        crossorigin={crossOrigin}
        style={imageStyle}
        onLoad={mergeEventHandlers(onLoad, handleLoad)}
        onError={mergeEventHandlers(onError, handleError)}
      >
        {children}
      </Primitive>
    )
  }
}, 'AvatarImage')
