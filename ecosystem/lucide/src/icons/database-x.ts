import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm17 17 5 5' }],
  ['path', { d: 'M19.323 13.744A9 3 0 0 0 21 12' }],
  ['path', { d: 'M21 13.127V5' }],
  ['path', { d: 'm22 17-5 5' }],
  ['path', { d: 'M3 12A9 3 0 0 0 13.563 14.954' }],
  ['path', { d: 'M3 5V19A9 3 0 0 0 13 21.981' }],
  ['ellipse', { cx: '12', cy: '5', rx: '9', ry: '3' }],
];

/**
 * @component @name DatabaseX
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xNyAxNyA1IDUiIC8+DQogIDxwYXRoIGQ9Ik0xOS4zMjMgMTMuNzQ0QTkgMyAwIDAgMCAyMSAxMiIgLz4NCiAgPHBhdGggZD0iTTIxIDEzLjEyN1Y1IiAvPg0KICA8cGF0aCBkPSJtMjIgMTctNSA1IiAvPg0KICA8cGF0aCBkPSJNMyAxMkE5IDMgMCAwIDAgMTMuNTYzIDE0Ljk1NCIgLz4NCiAgPHBhdGggZD0iTTMgNVYxOUE5IDMgMCAwIDAgMTMgMjEuOTgxIiAvPg0KICA8ZWxsaXBzZSBjeD0iMTIiIGN5PSI1IiByeD0iOSIgcnk9IjMiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/database-x
 * @see https://lucide.dev/icons/database-x - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const DatabaseX = createLucideIcon('database-x', __iconNode);

export default DatabaseX;
