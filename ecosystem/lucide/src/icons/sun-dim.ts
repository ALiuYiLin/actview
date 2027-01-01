import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '4' }],
  ['path', { d: 'M12 4h.01' }],
  ['path', { d: 'M20 12h.01' }],
  ['path', { d: 'M12 20h.01' }],
  ['path', { d: 'M4 12h.01' }],
  ['path', { d: 'M17.657 6.343h.01' }],
  ['path', { d: 'M17.657 17.657h.01' }],
  ['path', { d: 'M6.343 17.657h.01' }],
  ['path', { d: 'M6.343 6.343h.01' }],
];

/**
 * @component @name SunDim
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiIC8+DQogIDxwYXRoIGQ9Ik0xMiA0aC4wMSIgLz4NCiAgPHBhdGggZD0iTTIwIDEyaC4wMSIgLz4NCiAgPHBhdGggZD0iTTEyIDIwaC4wMSIgLz4NCiAgPHBhdGggZD0iTTQgMTJoLjAxIiAvPg0KICA8cGF0aCBkPSJNMTcuNjU3IDYuMzQzaC4wMSIgLz4NCiAgPHBhdGggZD0iTTE3LjY1NyAxNy42NTdoLjAxIiAvPg0KICA8cGF0aCBkPSJNNi4zNDMgMTcuNjU3aC4wMSIgLz4NCiAgPHBhdGggZD0iTTYuMzQzIDYuMzQzaC4wMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/sun-dim
 * @see https://lucide.dev/icons/sun-dim - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SunDim = createLucideIcon('sun-dim', __iconNode);

export default SunDim;
