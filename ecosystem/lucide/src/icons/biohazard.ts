import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '11.9', r: '2' }],
  ['path', { d: 'M6.7 3.4c-.9 2.5 0 5.2 2.2 6.7C6.5 9 3.7 9.6 2 11.6' }],
  ['path', { d: 'm8.9 10.1 1.4.8' }],
  ['path', { d: 'M17.3 3.4c.9 2.5 0 5.2-2.2 6.7 2.4-1.2 5.2-.6 6.9 1.5' }],
  ['path', { d: 'm15.1 10.1-1.4.8' }],
  ['path', { d: 'M16.7 20.8c-2.6-.4-4.6-2.6-4.7-5.3-.2 2.6-2.1 4.8-4.7 5.2' }],
  ['path', { d: 'M12 13.9v1.6' }],
  ['path', { d: 'M13.5 5.4c-1-.2-2-.2-3 0' }],
  ['path', { d: 'M17 16.4c.7-.7 1.2-1.6 1.5-2.5' }],
  ['path', { d: 'M5.5 13.9c.3.9.8 1.8 1.5 2.5' }],
];

/**
 * @component @name Biohazard
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTEuOSIgcj0iMiIgLz4NCiAgPHBhdGggZD0iTTYuNyAzLjRjLS45IDIuNSAwIDUuMiAyLjIgNi43QzYuNSA5IDMuNyA5LjYgMiAxMS42IiAvPg0KICA8cGF0aCBkPSJtOC45IDEwLjEgMS40LjgiIC8+DQogIDxwYXRoIGQ9Ik0xNy4zIDMuNGMuOSAyLjUgMCA1LjItMi4yIDYuNyAyLjQtMS4yIDUuMi0uNiA2LjkgMS41IiAvPg0KICA8cGF0aCBkPSJtMTUuMSAxMC4xLTEuNC44IiAvPg0KICA8cGF0aCBkPSJNMTYuNyAyMC44Yy0yLjYtLjQtNC42LTIuNi00LjctNS4zLS4yIDIuNi0yLjEgNC44LTQuNyA1LjIiIC8+DQogIDxwYXRoIGQ9Ik0xMiAxMy45djEuNiIgLz4NCiAgPHBhdGggZD0iTTEzLjUgNS40Yy0xLS4yLTItLjItMyAwIiAvPg0KICA8cGF0aCBkPSJNMTcgMTYuNGMuNy0uNyAxLjItMS42IDEuNS0yLjUiIC8+DQogIDxwYXRoIGQ9Ik01LjUgMTMuOWMuMy45LjggMS44IDEuNSAyLjUiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/biohazard
 * @see https://lucide.dev/icons/biohazard - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Biohazard = createLucideIcon('biohazard', __iconNode);

export default Biohazard;
