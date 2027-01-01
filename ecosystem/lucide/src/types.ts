import type {
  Component,
  SVGAttributes as ActViewSVGAttributes,
  VNodeChildren,
} from '@actview/jsx';

/**
 * The subset of SVG elements that Lucide icon nodes use for icon children.
 * Kept intentionally small, matching the icon source format.
 */
type SVGElementType =
  | 'circle'
  | 'ellipse'
  | 'g'
  | 'line'
  | 'path'
  | 'polygon'
  | 'polyline'
  | 'rect';

export type IconNode = [
  elementName: SVGElementType,
  attrs: Record<string, string>,
][];

export interface LucideProps extends ActViewSVGAttributes {
  /** Preferred ActView class prop. */
  class?: string;
  /** React-style class alias, normalized to `class`. */
  className?: string;
  style?: string | Record<string, string | number>;
  title?: string;
  key?: string | number | null;
  ref?: any;
  children?: VNodeChildren;
  size?: string | number;
  color?: string;
  strokeWidth?: string | number;
  absoluteStrokeWidth?: boolean;
  /**
   * 可选的作用域属性名（例如 `@10coding/jsx-scoped` 注入的 `data-v-*`）。
   * 传入后会以空字符串绑定到根 `<svg>`，方便作用域样式选择图标。
   */
  scopedId?: string;
}

export type LucideIcon = Component<LucideProps>;
