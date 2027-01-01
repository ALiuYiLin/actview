import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm4 4 2.5 2.5' }],
  ['path', { d: 'M13.5 6.5a4.95 4.95 0 0 0-7 7' }],
  ['path', { d: 'M15 5 5 15' }],
  ['path', { d: 'M14 17v.01' }],
  ['path', { d: 'M10 16v.01' }],
  ['path', { d: 'M13 13v.01' }],
  ['path', { d: 'M16 10v.01' }],
  ['path', { d: 'M11 20v.01' }],
  ['path', { d: 'M17 14v.01' }],
  ['path', { d: 'M20 11v.01' }],
];

/**
 * @component @name ShowerHead
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im00IDQgMi41IDIuNSIgLz4NCiAgPHBhdGggZD0iTTEzLjUgNi41YTQuOTUgNC45NSAwIDAgMC03IDciIC8+DQogIDxwYXRoIGQ9Ik0xNSA1IDUgMTUiIC8+DQogIDxwYXRoIGQ9Ik0xNCAxN3YuMDEiIC8+DQogIDxwYXRoIGQ9Ik0xMCAxNnYuMDEiIC8+DQogIDxwYXRoIGQ9Ik0xMyAxM3YuMDEiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxMHYuMDEiIC8+DQogIDxwYXRoIGQ9Ik0xMSAyMHYuMDEiIC8+DQogIDxwYXRoIGQ9Ik0xNyAxNHYuMDEiIC8+DQogIDxwYXRoIGQ9Ik0yMCAxMXYuMDEiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/shower-head
 * @see https://lucide.dev/icons/shower-head - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ShowerHead = createLucideIcon('shower-head', __iconNode);

export default ShowerHead;
