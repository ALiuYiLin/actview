import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 12h.01' }],
  ['path', { d: 'M16 12h.01' }],
  ['path', { d: 'm17 7 5 5-5 5' }],
  ['path', { d: 'm7 7-5 5 5 5' }],
  ['path', { d: 'M8 12h.01' }],
];

/**
 * @component @name ChevronsLeftRightEllipsis
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxMmguMDEiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxMmguMDEiIC8+DQogIDxwYXRoIGQ9Im0xNyA3IDUgNS01IDUiIC8+DQogIDxwYXRoIGQ9Im03IDctNSA1IDUgNSIgLz4NCiAgPHBhdGggZD0iTTggMTJoLjAxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/chevrons-left-right-ellipsis
 * @see https://lucide.dev/icons/chevrons-left-right-ellipsis - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ChevronsLeftRightEllipsis = createLucideIcon('chevrons-left-right-ellipsis', __iconNode);

export default ChevronsLeftRightEllipsis;
