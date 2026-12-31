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
  return <>
      {!props.image ? null : typeof props.image === 'string' || 'src' in props.image ? <img {...(props as any).scopedId ? {
      [(props as any).scopedId]: ""
    } : {}} class={['VPImage', props.class].filter(Boolean).join(' ')} src={withBase(typeof props.image === 'string' ? props.image : props.image.src)} alt={props.alt ?? (typeof props.image === 'string' ? '' : props.image.alt || '')} /> : <div {...(props as any).scopedId ? {
      [(props as any).scopedId]: ""
    } : {}} style={{
      display: 'contents'
    }}>
          <VPImage class="dark" image={props.image.dark} alt={props.image.alt} />
          <VPImage class="light" image={props.image.light} alt={props.image.alt} />
        </div>}
    </>;
}