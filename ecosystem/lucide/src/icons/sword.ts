import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm11 19-6-6' }],
  ['path', { d: 'm5 21-2-2' }],
  ['path', { d: 'm8 16-4 4' }],
  ['path', { d: 'M9.5 17.5 21 6V3h-3L6.5 14.5' }],
];

/**
 * @component @name Sword
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xMSAxOS02LTYiIC8+DQogIDxwYXRoIGQ9Im01IDIxLTItMiIgLz4NCiAgPHBhdGggZD0ibTggMTYtNCA0IiAvPg0KICA8cGF0aCBkPSJNOS41IDE3LjUgMjEgNlYzaC0zTDYuNSAxNC41IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/sword
 * @see https://lucide.dev/icons/sword - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Sword = createLucideIcon('sword', __iconNode);

export default Sword;
