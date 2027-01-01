import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '20', height: '15', x: '2', y: '4', rx: '2' }],
  ['rect', { width: '8', height: '7', x: '6', y: '8', rx: '1' }],
  ['path', { d: 'M18 8v7' }],
  ['path', { d: 'M6 19v2' }],
  ['path', { d: 'M18 19v2' }],
];

/**
 * @component @name Microwave
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIxNSIgeD0iMiIgeT0iNCIgcng9IjIiIC8+DQogIDxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjciIHg9IjYiIHk9IjgiIHJ4PSIxIiAvPg0KICA8cGF0aCBkPSJNMTggOHY3IiAvPg0KICA8cGF0aCBkPSJNNiAxOXYyIiAvPg0KICA8cGF0aCBkPSJNMTggMTl2MiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/microwave
 * @see https://lucide.dev/icons/microwave - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Microwave = createLucideIcon('microwave', __iconNode);

export default Microwave;
