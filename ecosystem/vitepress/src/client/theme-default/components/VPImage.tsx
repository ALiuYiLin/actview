import '../styles/components/VPImage.scoped.css';
import type { DefaultTheme } from '@actview/vitepress/theme';
import { withBase } from '@actview/vitepress';
export interface VPImageProps {
  image: DefaultTheme.ThemeableImage;
  alt?: string;
  [key: string]: any;
}

// defineComponent + JSX：render 内允许条件 return（VPImage 有递归与早退）
export function VPImage(props: VPImageProps) {
  const renderImage = () => {
    const {
      image,
      alt,
      class: className,
      scopedId,
      ...rest
    } = props;
    if (!image) return null;
    const scopedAttrs = scopedId ? { [scopedId]: '' } : {};
    if (typeof image === 'string' || 'src' in image) {
      const imageAttrs = typeof image === 'string' ? {} : image as Record<string, any>;
      return <img {...scopedAttrs} {...imageAttrs} {...rest} class={['VPImage', className].filter(Boolean).join(' ')} src={withBase(typeof image === 'string' ? image : image.src)} alt={alt ?? (typeof image === 'string' ? '' : image.alt || '')} />;
    }
    return <div {...scopedAttrs} style={{
      display: 'contents'
    }}>
        <VPImage {...rest} scopedId={scopedId} class={['dark', className].filter(Boolean).join(' ')} image={image.dark} alt={alt ?? image.alt} />
        <VPImage {...rest} scopedId={scopedId} class={['light', className].filter(Boolean).join(' ')} image={image.light} alt={alt ?? image.alt} />
      </div>;
  };
  return <>
      {renderImage()}
    </>;
}
