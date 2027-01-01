import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M2 21a8 8 0 0 1 11.873-7' }],
  ['circle', { cx: '10', cy: '8', r: '5' }],
  ['path', { d: 'm17 17 5 5' }],
  ['path', { d: 'm22 17-5 5' }],
];

/**
 * @component @name UserRoundX
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yIDIxYTggOCAwIDAgMSAxMS44NzMtNyIgLz4NCiAgPGNpcmNsZSBjeD0iMTAiIGN5PSI4IiByPSI1IiAvPg0KICA8cGF0aCBkPSJtMTcgMTcgNSA1IiAvPg0KICA8cGF0aCBkPSJtMjIgMTctNSA1IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/user-round-x
 * @see https://lucide.dev/icons/user-round-x - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const UserRoundX = createLucideIcon('user-round-x', __iconNode);

export default UserRoundX;
