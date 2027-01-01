import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '8' }],
  ['path', { d: 'M12 2v7.5' }],
  ['path', { d: 'm19 5-5.23 5.23' }],
  ['path', { d: 'M22 12h-7.5' }],
  ['path', { d: 'm19 19-5.23-5.23' }],
  ['path', { d: 'M12 14.5V22' }],
  ['path', { d: 'M10.23 13.77 5 19' }],
  ['path', { d: 'M9.5 12H2' }],
  ['path', { d: 'M10.23 10.23 5 5' }],
  ['circle', { cx: '12', cy: '12', r: '2.5' }],
];

/**
 * @component @name ShipWheel
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjgiIC8+DQogIDxwYXRoIGQ9Ik0xMiAydjcuNSIgLz4NCiAgPHBhdGggZD0ibTE5IDUtNS4yMyA1LjIzIiAvPg0KICA8cGF0aCBkPSJNMjIgMTJoLTcuNSIgLz4NCiAgPHBhdGggZD0ibTE5IDE5LTUuMjMtNS4yMyIgLz4NCiAgPHBhdGggZD0iTTEyIDE0LjVWMjIiIC8+DQogIDxwYXRoIGQ9Ik0xMC4yMyAxMy43NyA1IDE5IiAvPg0KICA8cGF0aCBkPSJNOS41IDEySDIiIC8+DQogIDxwYXRoIGQ9Ik0xMC4yMyAxMC4yMyA1IDUiIC8+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjIuNSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/ship-wheel
 * @see https://lucide.dev/icons/ship-wheel - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ShipWheel = createLucideIcon('ship-wheel', __iconNode);

export default ShipWheel;
