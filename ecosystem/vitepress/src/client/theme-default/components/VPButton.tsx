import '../styles/components/VPButton.scoped.css';
import { EXTERNAL_URL_RE } from '../../shared';
import { normalizeLink } from '../support/utils';
import { createElement } from '@actview/jsx';
export interface VPButtonProps {
  tag?: string;
  size?: 'medium' | 'big';
  theme?: 'brand' | 'alt' | 'sponsor';
  text?: string;
  href?: string;
  target?: string;
  rel?: string;
  children?: any;
  [key: string]: any;
}

// 注意：组件函数体（setup）只执行一次，任何在函数体内计算的派生值都会被
// 渲染闭包快照（props 变化后不更新）。size/theme/isExternal/Tag 全部放进
// makeAttrs() 在 JSX 内调用，每次重渲染读取最新 props；动态标签经
// <component is> 在 render 期解析。详见 design/setup-snapshot.md。
export function VPButton(props: VPButtonProps = {}) {
  const makeAttrs = () => {
    const size = props.size ?? 'medium';
    const theme = props.theme ?? 'brand';
    const isExternal = !!(props.href && EXTERNAL_URL_RE.test(props.href));
    const {
      tag,
      size: _size,
      theme: _theme,
      text: _text,
      href,
      target,
      rel,
      children: _children,
      class: className,
      scopedId,
      ...rest
    } = props;
    return {
      tag: tag || (href ? 'a' : 'button'),
      attrs: {
        ...rest,
        ...(scopedId ? { [scopedId]: '' } : {}),
        class: ['VPButton', size, theme, className].filter(Boolean).join(' '),
        href: href ? normalizeLink(href) : undefined,
        target: target ?? (isExternal ? '_blank' : undefined),
        rel: rel ?? (isExternal ? 'noreferrer' : undefined)
      }
    };
  };
  return <>
      {(() => {
      const { tag, attrs } = makeAttrs();
      const content = props.children ?? props.text ?? null;
      if (tag === 'a') return <a {...attrs as any}>{content}</a>;
      if (tag === 'button') return <button {...attrs as any}>{content}</button>;
      if (tag === 'div') return <div {...attrs as any}>{content}</div>;
      return createElement(tag, attrs, content);
    })()}
    </>;
}
