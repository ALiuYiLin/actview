import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 16v6' }],
  ['path', { d: 'M14 20h-4' }],
  ['path', { d: 'M18 2h4v4' }],
  ['path', { d: 'm2 2 7.17 7.17' }],
  ['path', { d: 'M2 5.355V2h3.357' }],
  ['path', { d: 'm22 2-7.17 7.17' }],
  ['path', { d: 'M8 5 5 8' }],
  ['circle', { cx: '12', cy: '12', r: '4' }],
];

/**
 * @component @name Transgender
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxNnY2IiAvPg0KICA8cGF0aCBkPSJNMTQgMjBoLTQiIC8+DQogIDxwYXRoIGQ9Ik0xOCAyaDR2NCIgLz4NCiAgPHBhdGggZD0ibTIgMiA3LjE3IDcuMTciIC8+DQogIDxwYXRoIGQ9Ik0yIDUuMzU1VjJoMy4zNTciIC8+DQogIDxwYXRoIGQ9Im0yMiAyLTcuMTcgNy4xNyIgLz4NCiAgPHBhdGggZD0iTTggNSA1IDgiIC8+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/transgender
 * @see https://lucide.dev/icons/transgender - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Transgender = createLucideIcon('transgender', __iconNode);

export default Transgender;
