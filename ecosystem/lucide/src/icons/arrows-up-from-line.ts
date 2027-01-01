import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm4 6 3-3 3 3' }],
  ['path', { d: 'M7 17V3' }],
  ['path', { d: 'm14 6 3-3 3 3' }],
  ['path', { d: 'M17 17V3' }],
  ['path', { d: 'M4 21h16' }],
];

/**
 * @component @name ArrowsUpFromLine
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im00IDYgMy0zIDMgMyIgLz4NCiAgPHBhdGggZD0iTTcgMTdWMyIgLz4NCiAgPHBhdGggZD0ibTE0IDYgMy0zIDMgMyIgLz4NCiAgPHBhdGggZD0iTTE3IDE3VjMiIC8+DQogIDxwYXRoIGQ9Ik00IDIxaDE2IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/arrows-up-from-line
 * @see https://lucide.dev/icons/arrows-up-from-line - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ArrowsUpFromLine = createLucideIcon('arrows-up-from-line', __iconNode);

export default ArrowsUpFromLine;
