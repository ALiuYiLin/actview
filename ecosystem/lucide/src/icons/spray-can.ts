import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M3 3h.01' }],
  ['path', { d: 'M7 5h.01' }],
  ['path', { d: 'M11 7h.01' }],
  ['path', { d: 'M3 7h.01' }],
  ['path', { d: 'M7 9h.01' }],
  ['path', { d: 'M3 11h.01' }],
  ['rect', { width: '4', height: '4', x: '15', y: '5' }],
  ['path', { d: 'm19 9 2 2v10c0 .6-.4 1-1 1h-6c-.6 0-1-.4-1-1V11l2-2' }],
  ['path', { d: 'm13 14 8-2' }],
  ['path', { d: 'm13 19 8-2' }],
];

/**
 * @component @name SprayCan
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0zIDNoLjAxIiAvPg0KICA8cGF0aCBkPSJNNyA1aC4wMSIgLz4NCiAgPHBhdGggZD0iTTExIDdoLjAxIiAvPg0KICA8cGF0aCBkPSJNMyA3aC4wMSIgLz4NCiAgPHBhdGggZD0iTTcgOWguMDEiIC8+DQogIDxwYXRoIGQ9Ik0zIDExaC4wMSIgLz4NCiAgPHJlY3Qgd2lkdGg9IjQiIGhlaWdodD0iNCIgeD0iMTUiIHk9IjUiIC8+DQogIDxwYXRoIGQ9Im0xOSA5IDIgMnYxMGMwIC42LS40IDEtMSAxaC02Yy0uNiAwLTEtLjQtMS0xVjExbDItMiIgLz4NCiAgPHBhdGggZD0ibTEzIDE0IDgtMiIgLz4NCiAgPHBhdGggZD0ibTEzIDE5IDgtMiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/spray-can
 * @see https://lucide.dev/icons/spray-can - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SprayCan = createLucideIcon('spray-can', __iconNode);

export default SprayCan;
