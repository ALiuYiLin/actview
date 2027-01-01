import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm14 6 4 4' }],
  ['path', { d: 'M17 3h4v4' }],
  ['path', { d: 'm21 3-7.75 7.75' }],
  ['circle', { cx: '9', cy: '15', r: '6' }],
];

/**
 * @component @name MarsStroke
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xNCA2IDQgNCIgLz4NCiAgPHBhdGggZD0iTTE3IDNoNHY0IiAvPg0KICA8cGF0aCBkPSJtMjEgMy03Ljc1IDcuNzUiIC8+DQogIDxjaXJjbGUgY3g9IjkiIGN5PSIxNSIgcj0iNiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/mars-stroke
 * @see https://lucide.dev/icons/mars-stroke - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const MarsStroke = createLucideIcon('mars-stroke', __iconNode);

export default MarsStroke;
