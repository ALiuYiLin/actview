import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 21v-1' }],
  ['path', { d: 'M10 4V3' }],
  ['path', { d: 'M10 9a3 3 0 0 0 0 6' }],
  ['path', { d: 'm14 20 1.25-2.5L18 18' }],
  ['path', { d: 'm14 4 1.25 2.5L18 6' }],
  ['path', { d: 'm17 21-3-6 1.5-3H22' }],
  ['path', { d: 'm17 3-3 6 1.5 3' }],
  ['path', { d: 'M2 12h1' }],
  ['path', { d: 'm20 10-1.5 2 1.5 2' }],
  ['path', { d: 'm3.64 18.36.7-.7' }],
  ['path', { d: 'm4.34 6.34-.7-.7' }],
];

/**
 * @component @name SunSnow
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAyMXYtMSIgLz4NCiAgPHBhdGggZD0iTTEwIDRWMyIgLz4NCiAgPHBhdGggZD0iTTEwIDlhMyAzIDAgMCAwIDAgNiIgLz4NCiAgPHBhdGggZD0ibTE0IDIwIDEuMjUtMi41TDE4IDE4IiAvPg0KICA8cGF0aCBkPSJtMTQgNCAxLjI1IDIuNUwxOCA2IiAvPg0KICA8cGF0aCBkPSJtMTcgMjEtMy02IDEuNS0zSDIyIiAvPg0KICA8cGF0aCBkPSJtMTcgMy0zIDYgMS41IDMiIC8+DQogIDxwYXRoIGQ9Ik0yIDEyaDEiIC8+DQogIDxwYXRoIGQ9Im0yMCAxMC0xLjUgMiAxLjUgMiIgLz4NCiAgPHBhdGggZD0ibTMuNjQgMTguMzYuNy0uNyIgLz4NCiAgPHBhdGggZD0ibTQuMzQgNi4zNC0uNy0uNyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/sun-snow
 * @see https://lucide.dev/icons/sun-snow - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SunSnow = createLucideIcon('sun-snow', __iconNode);

export default SunSnow;
