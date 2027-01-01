import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm5.2 6.2 1.4 1.4' }],
  ['path', { d: 'M2 13h2' }],
  ['path', { d: 'M20 13h2' }],
  ['path', { d: 'm17.4 7.6 1.4-1.4' }],
  ['path', { d: 'M22 17H2' }],
  ['path', { d: 'M22 21H2' }],
  ['path', { d: 'M16 13a4 4 0 0 0-8 0' }],
  ['path', { d: 'M12 5V2.5' }],
];

/**
 * @component @name Haze
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im01LjIgNi4yIDEuNCAxLjQiIC8+DQogIDxwYXRoIGQ9Ik0yIDEzaDIiIC8+DQogIDxwYXRoIGQ9Ik0yMCAxM2gyIiAvPg0KICA8cGF0aCBkPSJtMTcuNCA3LjYgMS40LTEuNCIgLz4NCiAgPHBhdGggZD0iTTIyIDE3SDIiIC8+DQogIDxwYXRoIGQ9Ik0yMiAyMUgyIiAvPg0KICA8cGF0aCBkPSJNMTYgMTNhNCA0IDAgMCAwLTggMCIgLz4NCiAgPHBhdGggZD0iTTEyIDVWMi41IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/haze
 * @see https://lucide.dev/icons/haze - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Haze = createLucideIcon('haze', __iconNode);

export default Haze;
