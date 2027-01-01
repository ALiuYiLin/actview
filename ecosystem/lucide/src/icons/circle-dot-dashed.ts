import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10.1 2.18a9.93 9.93 0 0 1 3.8 0' }],
  ['path', { d: 'M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7' }],
  ['path', { d: 'M21.82 10.1a9.93 9.93 0 0 1 0 3.8' }],
  ['path', { d: 'M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69' }],
  ['path', { d: 'M13.9 21.82a9.94 9.94 0 0 1-3.8 0' }],
  ['path', { d: 'M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7' }],
  ['path', { d: 'M2.18 13.9a9.93 9.93 0 0 1 0-3.8' }],
  ['path', { d: 'M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69' }],
  ['circle', { cx: '12', cy: '12', r: '1' }],
];

/**
 * @component @name CircleDotDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMC4xIDIuMThhOS45MyA5LjkzIDAgMCAxIDMuOCAwIiAvPg0KICA8cGF0aCBkPSJNMTcuNiAzLjcxYTkuOTUgOS45NSAwIDAgMSAyLjY5IDIuNyIgLz4NCiAgPHBhdGggZD0iTTIxLjgyIDEwLjFhOS45MyA5LjkzIDAgMCAxIDAgMy44IiAvPg0KICA8cGF0aCBkPSJNMjAuMjkgMTcuNmE5Ljk1IDkuOTUgMCAwIDEtMi43IDIuNjkiIC8+DQogIDxwYXRoIGQ9Ik0xMy45IDIxLjgyYTkuOTQgOS45NCAwIDAgMS0zLjggMCIgLz4NCiAgPHBhdGggZD0iTTYuNCAyMC4yOWE5Ljk1IDkuOTUgMCAwIDEtMi42OS0yLjciIC8+DQogIDxwYXRoIGQ9Ik0yLjE4IDEzLjlhOS45MyA5LjkzIDAgMCAxIDAtMy44IiAvPg0KICA8cGF0aCBkPSJNMy43MSA2LjRhOS45NSA5Ljk1IDAgMCAxIDIuNy0yLjY5IiAvPg0KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/circle-dot-dashed
 * @see https://lucide.dev/icons/circle-dot-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const CircleDotDashed = createLucideIcon('circle-dot-dashed', __iconNode);

export default CircleDotDashed;
