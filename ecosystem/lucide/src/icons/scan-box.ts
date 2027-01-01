import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 12v5.5' }],
  ['path', { d: 'M17 3h2a2 2 0 012 2v2' }],
  ['path', { d: 'M21 17v2a2 2 0 01-2 2h-2' }],
  ['path', { d: 'M3 7V5a2 2 0 012-2h2' }],
  ['path', { d: 'M7 21H5a2 2 0 01-2-2v-2' }],
  ['path', { d: 'M7.264 9.252 12 12l4.737-2.748' }],
  [
    'path',
    {
      d: 'M7.995 8.514A2 2 0 007 10.244v3.516a2 2 0 00.996 1.73l3 1.74a2 2 0 002.008 0l3-1.74A2 2 0 0017 13.76v-3.517a2 2 0 00-.995-1.73l-3-1.742a2 2 0 00-1.892-.064z',
    },
  ],
];

/**
 * @component @name ScanBox
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxMnY1LjUiIC8+DQogIDxwYXRoIGQ9Ik0xNyAzaDJhMiAyIDAgMDEyIDJ2MiIgLz4NCiAgPHBhdGggZD0iTTIxIDE3djJhMiAyIDAgMDEtMiAyaC0yIiAvPg0KICA8cGF0aCBkPSJNMyA3VjVhMiAyIDAgMDEyLTJoMiIgLz4NCiAgPHBhdGggZD0iTTcgMjFINWEyIDIgMCAwMS0yLTJ2LTIiIC8+DQogIDxwYXRoIGQ9Ik03LjI2NCA5LjI1MiAxMiAxMmw0LjczNy0yLjc0OCIgLz4NCiAgPHBhdGggZD0iTTcuOTk1IDguNTE0QTIgMiAwIDAwNyAxMC4yNDR2My41MTZhMiAyIDAgMDAuOTk2IDEuNzNsMyAxLjc0YTIgMiAwIDAwMi4wMDggMGwzLTEuNzRBMiAyIDAgMDAxNyAxMy43NnYtMy41MTdhMiAyIDAgMDAtLjk5NS0xLjczbC0zLTEuNzQyYTIgMiAwIDAwLTEuODkyLS4wNjR6IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/scan-box
 * @see https://lucide.dev/icons/scan-box - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ScanBox = createLucideIcon('scan-box', __iconNode);

export default ScanBox;
