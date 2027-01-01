import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '7', cy: '7', r: '5' }],
  ['circle', { cx: '17', cy: '17', r: '5' }],
  ['path', { d: 'M12 17h10' }],
  ['path', { d: 'm3.46 10.54 7.08-7.08' }],
];

/**
 * @component @name Tablets
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjciIGN5PSI3IiByPSI1IiAvPg0KICA8Y2lyY2xlIGN4PSIxNyIgY3k9IjE3IiByPSI1IiAvPg0KICA8cGF0aCBkPSJNMTIgMTdoMTAiIC8+DQogIDxwYXRoIGQ9Im0zLjQ2IDEwLjU0IDcuMDgtNy4wOCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/tablets
 * @see https://lucide.dev/icons/tablets - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Tablets = createLucideIcon('tablets', __iconNode);

export default Tablets;
