import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 22v-6.57' }],
  ['path', { d: 'M12 11h.01' }],
  ['path', { d: 'M12 7h.01' }],
  ['path', { d: 'M14 15.43V22' }],
  ['path', { d: 'M15 16a5 5 0 0 0-6 0' }],
  ['path', { d: 'M16 11h.01' }],
  ['path', { d: 'M16 7h.01' }],
  ['path', { d: 'M8 11h.01' }],
  ['path', { d: 'M8 7h.01' }],
  ['rect', { x: '4', y: '2', width: '16', height: '20', rx: '2' }],
];

/**
 * @component @name Hotel
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAyMnYtNi41NyIgLz4NCiAgPHBhdGggZD0iTTEyIDExaC4wMSIgLz4NCiAgPHBhdGggZD0iTTEyIDdoLjAxIiAvPg0KICA8cGF0aCBkPSJNMTQgMTUuNDNWMjIiIC8+DQogIDxwYXRoIGQ9Ik0xNSAxNmE1IDUgMCAwIDAtNiAwIiAvPg0KICA8cGF0aCBkPSJNMTYgMTFoLjAxIiAvPg0KICA8cGF0aCBkPSJNMTYgN2guMDEiIC8+DQogIDxwYXRoIGQ9Ik04IDExaC4wMSIgLz4NCiAgPHBhdGggZD0iTTggN2guMDEiIC8+DQogIDxyZWN0IHg9IjQiIHk9IjIiIHdpZHRoPSIxNiIgaGVpZ2h0PSIyMCIgcng9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/hotel
 * @see https://lucide.dev/icons/hotel - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Hotel = createLucideIcon('hotel', __iconNode);

export default Hotel;
