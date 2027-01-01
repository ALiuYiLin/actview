import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M4 6 2 7' }],
  ['path', { d: 'M10 6h4' }],
  ['path', { d: 'm22 7-2-1' }],
  ['rect', { width: '16', height: '16', x: '4', y: '3', rx: '2' }],
  ['path', { d: 'M4 11h16' }],
  ['path', { d: 'M8 15h.01' }],
  ['path', { d: 'M16 15h.01' }],
  ['path', { d: 'M6 19v2' }],
  ['path', { d: 'M18 21v-2' }],
];

/**
 * @component @name BusFront
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik00IDYgMiA3IiAvPg0KICA8cGF0aCBkPSJNMTAgNmg0IiAvPg0KICA8cGF0aCBkPSJtMjIgNy0yLTEiIC8+DQogIDxyZWN0IHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgeD0iNCIgeT0iMyIgcng9IjIiIC8+DQogIDxwYXRoIGQ9Ik00IDExaDE2IiAvPg0KICA8cGF0aCBkPSJNOCAxNWguMDEiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxNWguMDEiIC8+DQogIDxwYXRoIGQ9Ik02IDE5djIiIC8+DQogIDxwYXRoIGQ9Ik0xOCAyMXYtMiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/bus-front
 * @see https://lucide.dev/icons/bus-front - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BusFront = createLucideIcon('bus-front', __iconNode);

export default BusFront;
