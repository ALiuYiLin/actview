import '../styles/components/VPMenuGroup.scoped.css';
import type { DefaultTheme } from '@actview/vitepress/theme';
import { VPMenuLink } from './VPMenuLink';
export interface VPMenuGroupProps {
  text?: string;
  items: Array<DefaultTheme.NavItemComponent | DefaultTheme.NavItemChildren | DefaultTheme.NavItemWithLink>;
}
export function VPMenuGroup(props: VPMenuGroupProps) {
  return <div {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} class="VPMenuGroup">
      {props.text ? <p class="title">{props.text}</p> : null}
      {props.items.map((item, i) => 'link' in item ? <VPMenuLink key={i} item={item as DefaultTheme.NavItemWithLink} /> : null)}
    </div>;
}