import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 12 4.207 4.207A.707.707 0 0 1 4.707 3h14.586a.707.707 0 0 1 .5 1.207z' }],
  ['path', { d: 'M12 12v10' }],
  ['path', { d: 'M7 22h10' }],
];

/**
 * @component @name Martini
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxMiA0LjIwNyA0LjIwN0EuNzA3LjcwNyAwIDAgMSA0LjcwNyAzaDE0LjU4NmEuNzA3LjcwNyAwIDAgMSAuNSAxLjIwN3oiIC8+DQogIDxwYXRoIGQ9Ik0xMiAxMnYxMCIgLz4NCiAgPHBhdGggZD0iTTcgMjJoMTAiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/martini
 * @see https://lucide.dev/icons/martini - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Martini = createLucideIcon('martini', __iconNode);

export default Martini;
