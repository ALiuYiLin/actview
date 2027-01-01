import { isLinkExternal, normalizeLink } from '../support/utils';
import { createElement } from '@actview/jsx';
export interface VPLinkProps {
  tag?: string;
  href?: string;
  noIcon?: boolean;
  external?: boolean;
  target?: string;
  rel?: string;
  children?: any;
  [key: string]: any;
}

// 注意：组件函数体（setup）只执行一次，任何在函数体内计算的派生值都会被
// 渲染闭包快照（props 变化后不更新——曾导致导航高亮不更新 bug）。
// 因此 Tag / cls / external 判定全部放进 makeAttrs()，在 JSX 表达式内调用，
// 每次重渲染都读取最新 props；动态标签经 <component is> 在 render 期解析。
export function VPLink(props: VPLinkProps = {}) {
  const makeAttrs = () => {
    const {
      tag,
      href,
      noIcon,
      external,
      target,
      rel,
      class: className,
      scopedId,
      children: _children,
      ...rest
    } = props;
    const isExternal = isLinkExternal(href, target, external);
    return {
      tag: tag ?? (href ? 'a' : 'span'),
      attrs: {
        ...rest,
        ...(scopedId ? { [scopedId]: '' } : {}),
        class: ['VPLink', href ? 'link' : '', isExternal ? 'vp-external-link-icon' : '', noIcon ? 'no-icon' : '', className ?? ''].filter(Boolean).join(' '),
        href: href ? normalizeLink(href) : undefined,
        target: target ?? (isExternal ? '_blank' : undefined),
        rel: rel ?? (isExternal ? 'noreferrer' : undefined)
      }
    };
  };
  return <>
      {(() => {
      const { tag, attrs } = makeAttrs();
      return createElement(tag, attrs, props.children ?? null);
    })()}
    </>;
}
