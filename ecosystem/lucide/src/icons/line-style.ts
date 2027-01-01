import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M11 5h2' }],
  ['path', { d: 'M15 12h6' }],
  ['path', { d: 'M19 5h2' }],
  ['path', { d: 'M3 12h6' }],
  ['path', { d: 'M3 19h18' }],
  ['path', { d: 'M3 5h2' }],
];

/**
 * @component @name LineStyle
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSA1aDIiIC8+DQogIDxwYXRoIGQ9Ik0xNSAxMmg2IiAvPg0KICA8cGF0aCBkPSJNMTkgNWgyIiAvPg0KICA8cGF0aCBkPSJNMyAxMmg2IiAvPg0KICA8cGF0aCBkPSJNMyAxOWgxOCIgLz4NCiAgPHBhdGggZD0iTTMgNWgyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/line-style
 * @see https://lucide.dev/icons/line-style - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const LineStyle = createLucideIcon('line-style', __iconNode);

export default LineStyle;
