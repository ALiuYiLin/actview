import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M3 5v14' }],
  ['path', { d: 'M8 5v14' }],
  ['path', { d: 'M12 5v14' }],
  ['path', { d: 'M17 5v14' }],
  ['path', { d: 'M21 5v14' }],
];

/**
 * @component @name Barcode
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0zIDV2MTQiIC8+DQogIDxwYXRoIGQ9Ik04IDV2MTQiIC8+DQogIDxwYXRoIGQ9Ik0xMiA1djE0IiAvPg0KICA8cGF0aCBkPSJNMTcgNXYxNCIgLz4NCiAgPHBhdGggZD0iTTIxIDV2MTQiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/barcode
 * @see https://lucide.dev/icons/barcode - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Barcode = createLucideIcon('barcode', __iconNode);

export default Barcode;
