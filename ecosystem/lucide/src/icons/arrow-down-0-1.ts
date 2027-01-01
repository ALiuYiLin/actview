import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm3 16 4 4 4-4' }],
  ['path', { d: 'M7 20V4' }],
  ['rect', { x: '15', y: '4', width: '4', height: '6', ry: '2' }],
  ['path', { d: 'M17 20v-6h-2' }],
  ['path', { d: 'M15 20h4' }],
];

/**
 * @component @name ArrowDown01
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0zIDE2IDQgNCA0LTQiIC8+DQogIDxwYXRoIGQ9Ik03IDIwVjQiIC8+DQogIDxyZWN0IHg9IjE1IiB5PSI0IiB3aWR0aD0iNCIgaGVpZ2h0PSI2IiByeT0iMiIgLz4NCiAgPHBhdGggZD0iTTE3IDIwdi02aC0yIiAvPg0KICA8cGF0aCBkPSJNMTUgMjBoNCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/arrow-down-0-1
 * @see https://lucide.dev/icons/arrow-down-0-1 - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ArrowDown01 = createLucideIcon('arrow-down-0-1', __iconNode);

export default ArrowDown01;
