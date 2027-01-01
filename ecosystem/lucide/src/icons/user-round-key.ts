import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M19 11v6' }],
  ['path', { d: 'M19 13h2' }],
  ['path', { d: 'M2 21a8 8 0 0 1 12.868-6.349' }],
  ['circle', { cx: '10', cy: '8', r: '5' }],
  ['circle', { cx: '19', cy: '19', r: '2' }],
];

/**
 * @component @name UserRoundKey
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xOSAxMXY2IiAvPg0KICA8cGF0aCBkPSJNMTkgMTNoMiIgLz4NCiAgPHBhdGggZD0iTTIgMjFhOCA4IDAgMCAxIDEyLjg2OC02LjM0OSIgLz4NCiAgPGNpcmNsZSBjeD0iMTAiIGN5PSI4IiByPSI1IiAvPg0KICA8Y2lyY2xlIGN4PSIxOSIgY3k9IjE5IiByPSIyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/user-round-key
 * @see https://lucide.dev/icons/user-round-key - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const UserRoundKey = createLucideIcon('user-round-key', __iconNode);

export default UserRoundKey;
