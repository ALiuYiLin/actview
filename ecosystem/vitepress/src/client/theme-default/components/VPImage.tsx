import '../styles/components/VPImage.scoped.css'
import type { DefaultTheme } from 'vitepress-actview/theme'
import { withBase } from 'vitepress-actview'
export interface VPImageProps {
  image: DefaultTheme.ThemeableImage
  alt?: string
  [key: string]: any
}

// defineComponent + JSX：render 内允许条件 return（VPImage 有递归与早退）
export function VPImage(props: VPImageProps) {
  const renderImage = () => {
    const { image, alt, class: className, ...rest } = props
    if (!image) return null
    if (typeof image === 'string' || 'src' in image) {
      const imageAttrs =
        typeof image === 'string' ? {} : (image as Record<string, any>)
      return (
        <img
          {...imageAttrs}
          {...rest}
          class={['VPImage', className].filter(Boolean).join(' ')}
          src={withBase(typeof image === 'string' ? image : image.src)}
          alt={alt ?? (typeof image === 'string' ? '' : image.alt || '')}
        />
      )
    }
    return (
      <div
        style={{
          display: 'contents',
        }}
      >
        <VPImage
          {...rest}
          class={['dark', className].filter(Boolean).join(' ')}
          image={image.dark}
          alt={alt ?? image.alt}
        />
        <VPImage
          {...rest}
          class={['light', className].filter(Boolean).join(' ')}
          image={image.light}
          alt={alt ?? image.alt}
        />
      </div>
    )
  }
  return <>{renderImage()}</>
}
