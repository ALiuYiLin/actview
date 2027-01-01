import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M14 3v11' }],
  ['path', { d: 'M14 9h-3a3 3 0 0 1 0-6h9' }],
  ['path', { d: 'M18 3v11' }],
  ['path', { d: 'M22 18H2l4-4' }],
  ['path', { d: 'm6 22-4-4' }],
];

/**
 * @component @name PilcrowLeft
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNCAzdjExIiAvPg0KICA8cGF0aCBkPSJNMTQgOWgtM2EzIDMgMCAwIDEgMC02aDkiIC8+DQogIDxwYXRoIGQ9Ik0xOCAzdjExIiAvPg0KICA8cGF0aCBkPSJNMjIgMThIMmw0LTQiIC8+DQogIDxwYXRoIGQ9Im02IDIyLTQtNCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/pilcrow-left
 * @see https://lucide.dev/icons/pilcrow-left - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PilcrowLeft = createLucideIcon('pilcrow-left', __iconNode);

export default PilcrowLeft;
