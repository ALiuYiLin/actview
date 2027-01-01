import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2', ry: '2' }],
  ['path', { d: 'M16 8h.01' }],
  ['path', { d: 'M16 12h.01' }],
  ['path', { d: 'M16 16h.01' }],
  ['path', { d: 'M8 8h.01' }],
  ['path', { d: 'M8 12h.01' }],
  ['path', { d: 'M8 16h.01' }],
];

/**
 * @component @name Dice6
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiIHJ5PSIyIiAvPg0KICA8cGF0aCBkPSJNMTYgOGguMDEiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxMmguMDEiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxNmguMDEiIC8+DQogIDxwYXRoIGQ9Ik04IDhoLjAxIiAvPg0KICA8cGF0aCBkPSJNOCAxMmguMDEiIC8+DQogIDxwYXRoIGQ9Ik04IDE2aC4wMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/dice-6
 * @see https://lucide.dev/icons/dice-6 - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Dice6 = createLucideIcon('dice-6', __iconNode);

export default Dice6;
