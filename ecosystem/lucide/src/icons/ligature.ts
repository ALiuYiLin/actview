import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M14 12h2v8' }],
  ['path', { d: 'M14 20h4' }],
  ['path', { d: 'M6 12h4' }],
  ['path', { d: 'M6 20h4' }],
  ['path', { d: 'M8 20V8a4 4 0 0 1 7.464-2' }],
];

/**
 * @component @name Ligature
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNCAxMmgydjgiIC8+DQogIDxwYXRoIGQ9Ik0xNCAyMGg0IiAvPg0KICA8cGF0aCBkPSJNNiAxMmg0IiAvPg0KICA8cGF0aCBkPSJNNiAyMGg0IiAvPg0KICA8cGF0aCBkPSJNOCAyMFY4YTQgNCAwIDAgMSA3LjQ2NC0yIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/ligature
 * @see https://lucide.dev/icons/ligature - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Ligature = createLucideIcon('ligature', __iconNode);

export default Ligature;
