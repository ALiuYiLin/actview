import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm10 20-1.25-2.5L6 18' }],
  ['path', { d: 'M10 4 8.75 6.5 6 6' }],
  ['path', { d: 'm14 20 1.25-2.5L18 18' }],
  ['path', { d: 'm14 4 1.25 2.5L18 6' }],
  ['path', { d: 'm17 21-3-6h-4' }],
  ['path', { d: 'm17 3-3 6 1.5 3' }],
  ['path', { d: 'M2 12h6.5L10 9' }],
  ['path', { d: 'm20 10-1.5 2 1.5 2' }],
  ['path', { d: 'M22 12h-6.5L14 15' }],
  ['path', { d: 'm4 10 1.5 2L4 14' }],
  ['path', { d: 'm7 21 3-6-1.5-3' }],
  ['path', { d: 'm7 3 3 6h4' }],
];

/**
 * @component @name Snowflake
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xMCAyMC0xLjI1LTIuNUw2IDE4IiAvPg0KICA8cGF0aCBkPSJNMTAgNCA4Ljc1IDYuNSA2IDYiIC8+DQogIDxwYXRoIGQ9Im0xNCAyMCAxLjI1LTIuNUwxOCAxOCIgLz4NCiAgPHBhdGggZD0ibTE0IDQgMS4yNSAyLjVMMTggNiIgLz4NCiAgPHBhdGggZD0ibTE3IDIxLTMtNmgtNCIgLz4NCiAgPHBhdGggZD0ibTE3IDMtMyA2IDEuNSAzIiAvPg0KICA8cGF0aCBkPSJNMiAxMmg2LjVMMTAgOSIgLz4NCiAgPHBhdGggZD0ibTIwIDEwLTEuNSAyIDEuNSAyIiAvPg0KICA8cGF0aCBkPSJNMjIgMTJoLTYuNUwxNCAxNSIgLz4NCiAgPHBhdGggZD0ibTQgMTAgMS41IDJMNCAxNCIgLz4NCiAgPHBhdGggZD0ibTcgMjEgMy02LTEuNS0zIiAvPg0KICA8cGF0aCBkPSJtNyAzIDMgNmg0IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/snowflake
 * @see https://lucide.dev/icons/snowflake - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Snowflake = createLucideIcon('snowflake', __iconNode);

export default Snowflake;
