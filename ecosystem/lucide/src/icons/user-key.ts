import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M20 11v6' }],
  ['path', { d: 'M20 13h2' }],
  ['path', { d: 'M3 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 2.072.578' }],
  ['circle', { cx: '10', cy: '7', r: '4' }],
  ['circle', { cx: '20', cy: '19', r: '2' }],
];

/**
 * @component @name UserKey
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yMCAxMXY2IiAvPg0KICA8cGF0aCBkPSJNMjAgMTNoMiIgLz4NCiAgPHBhdGggZD0iTTMgMjF2LTJhNCA0IDAgMCAxIDQtNGg2YTQgNCAwIDAgMSAyLjA3Mi41NzgiIC8+DQogIDxjaXJjbGUgY3g9IjEwIiBjeT0iNyIgcj0iNCIgLz4NCiAgPGNpcmNsZSBjeD0iMjAiIGN5PSIxOSIgcj0iMiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/user-key
 * @see https://lucide.dev/icons/user-key - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const UserKey = createLucideIcon('user-key', __iconNode);

export default UserKey;
