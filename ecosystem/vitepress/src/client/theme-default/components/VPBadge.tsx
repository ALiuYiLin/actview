import '../styles/components/VPBadge.css';
export interface VPBadgeProps {
  text?: string;
  type?: 'info' | 'tip' | 'warning' | 'danger';
  children?: any;
}
export function VPBadge(props: VPBadgeProps = {}) {
  const getType = () => props.type ?? 'tip';
  return <span {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} class={['VPBadge', getType()].filter(Boolean).join(' ')}>
      {/* slot 内容优先，否则 text（原模板 <slot>{{ text }}</slot>） */}
      {props.children ?? props.text ?? null}
    </span>;
}
