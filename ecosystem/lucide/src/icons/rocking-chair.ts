import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm15 13 3.708 7.416' }],
  ['path', { d: 'M3 19a15 15 0 0 0 18 0' }],
  ['path', { d: 'm3 2 3.21 9.633A2 2 0 0 0 8.109 13H18' }],
  ['path', { d: 'm9 13-3.708 7.416' }],
];

/**
 * @component @name RockingChair
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xNSAxMyAzLjcwOCA3LjQxNiIgLz4NCiAgPHBhdGggZD0iTTMgMTlhMTUgMTUgMCAwIDAgMTggMCIgLz4NCiAgPHBhdGggZD0ibTMgMiAzLjIxIDkuNjMzQTIgMiAwIDAgMCA4LjEwOSAxM0gxOCIgLz4NCiAgPHBhdGggZD0ibTkgMTMtMy43MDggNy40MTYiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/rocking-chair
 * @see https://lucide.dev/icons/rocking-chair - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const RockingChair = createLucideIcon('rocking-chair', __iconNode);

export default RockingChair;
