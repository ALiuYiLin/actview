import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm3 8 4-4 4 4' }],
  ['path', { d: 'M7 4v16' }],
  ['path', { d: 'M11 12h10' }],
  ['path', { d: 'M11 16h7' }],
  ['path', { d: 'M11 20h4' }],
];

/**
 * @component @name ArrowUpWideNarrow
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0zIDggNC00IDQgNCIgLz4NCiAgPHBhdGggZD0iTTcgNHYxNiIgLz4NCiAgPHBhdGggZD0iTTExIDEyaDEwIiAvPg0KICA8cGF0aCBkPSJNMTEgMTZoNyIgLz4NCiAgPHBhdGggZD0iTTExIDIwaDQiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/arrow-up-wide-narrow
 * @see https://lucide.dev/icons/arrow-up-wide-narrow - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ArrowUpWideNarrow = createLucideIcon('arrow-up-wide-narrow', __iconNode);

export default ArrowUpWideNarrow;
