import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm3 8 4-4 4 4' }],
  ['path', { d: 'M7 4v16' }],
  ['path', { d: 'M11 12h4' }],
  ['path', { d: 'M11 16h7' }],
  ['path', { d: 'M11 20h10' }],
];

/**
 * @component @name ArrowUpNarrowWide
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0zIDggNC00IDQgNCIgLz4NCiAgPHBhdGggZD0iTTcgNHYxNiIgLz4NCiAgPHBhdGggZD0iTTExIDEyaDQiIC8+DQogIDxwYXRoIGQ9Ik0xMSAxNmg3IiAvPg0KICA8cGF0aCBkPSJNMTEgMjBoMTAiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/arrow-up-narrow-wide
 * @see https://lucide.dev/icons/arrow-up-narrow-wide - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ArrowUpNarrowWide = createLucideIcon('arrow-up-narrow-wide', __iconNode);

export default ArrowUpNarrowWide;
