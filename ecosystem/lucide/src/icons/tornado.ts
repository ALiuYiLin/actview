import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M21 4H3' }],
  ['path', { d: 'M18 8H6' }],
  ['path', { d: 'M19 12H9' }],
  ['path', { d: 'M16 16h-6' }],
  ['path', { d: 'M11 20H9' }],
];

/**
 * @component @name Tornado
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yMSA0SDMiIC8+DQogIDxwYXRoIGQ9Ik0xOCA4SDYiIC8+DQogIDxwYXRoIGQ9Ik0xOSAxMkg5IiAvPg0KICA8cGF0aCBkPSJNMTYgMTZoLTYiIC8+DQogIDxwYXRoIGQ9Ik0xMSAyMEg5IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/tornado
 * @see https://lucide.dev/icons/tornado - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Tornado = createLucideIcon('tornado', __iconNode);

export default Tornado;
