import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M15 4H7' }],
  ['path', { d: 'm18 16 3 3-3 3' }],
  ['path', { d: 'M3 4v13a2 2 0 0 0 2 2h16' }],
  ['path', { d: 'M7 14h7' }],
  ['path', { d: 'M7 9h12' }],
];

/**
 * @component @name Summary
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNSA0SDciIC8+DQogIDxwYXRoIGQ9Im0xOCAxNiAzIDMtMyAzIiAvPg0KICA8cGF0aCBkPSJNMyA0djEzYTIgMiAwIDAgMCAyIDJoMTYiIC8+DQogIDxwYXRoIGQ9Ik03IDE0aDciIC8+DQogIDxwYXRoIGQ9Ik03IDloMTIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/summary
 * @see https://lucide.dev/icons/summary - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Summary = createLucideIcon('summary', __iconNode);

export default Summary;
