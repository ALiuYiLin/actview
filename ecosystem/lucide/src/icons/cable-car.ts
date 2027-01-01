import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 3h.01' }],
  ['path', { d: 'M14 2h.01' }],
  ['path', { d: 'm2 9 20-5' }],
  ['path', { d: 'M12 12V6.5' }],
  ['rect', { width: '16', height: '10', x: '4', y: '12', rx: '3' }],
  ['path', { d: 'M9 12v5' }],
  ['path', { d: 'M15 12v5' }],
  ['path', { d: 'M4 17h16' }],
];

/**
 * @component @name CableCar
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAzaC4wMSIgLz4NCiAgPHBhdGggZD0iTTE0IDJoLjAxIiAvPg0KICA8cGF0aCBkPSJtMiA5IDIwLTUiIC8+DQogIDxwYXRoIGQ9Ik0xMiAxMlY2LjUiIC8+DQogIDxyZWN0IHdpZHRoPSIxNiIgaGVpZ2h0PSIxMCIgeD0iNCIgeT0iMTIiIHJ4PSIzIiAvPg0KICA8cGF0aCBkPSJNOSAxMnY1IiAvPg0KICA8cGF0aCBkPSJNMTUgMTJ2NSIgLz4NCiAgPHBhdGggZD0iTTQgMTdoMTYiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/cable-car
 * @see https://lucide.dev/icons/cable-car - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const CableCar = createLucideIcon('cable-car', __iconNode);

export default CableCar;
