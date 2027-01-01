import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M11 2v2' }],
  ['path', { d: 'M12 3h-2' }],
  ['path', { d: 'M13.5 10.5 22 2' }],
  [
    'path',
    {
      d: 'M14.734 13.841a2 2 0 00-.314-2.42L12.58 9.58a2 2 0 00-2.421-.314l-7.657 4.461A1 1 0 002.3 15.3l6.403 6.403a1 1 0 001.571-.204z',
    },
  ],
  ['path', { d: 'M20 15v4' }],
  ['path', { d: 'M22 17h-4' }],
  ['path', { d: 'M4 4v4' }],
  ['path', { d: 'm5 18 2-2' }],
  ['path', { d: 'M6 6H2' }],
  ['path', { d: 'm7.699 10.7 5.602 5.601' }],
];

/**
 * @component @name BroomSparkles
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSAydjIiIC8+DQogIDxwYXRoIGQ9Ik0xMiAzaC0yIiAvPg0KICA8cGF0aCBkPSJNMTMuNSAxMC41IDIyIDIiIC8+DQogIDxwYXRoIGQ9Ik0xNC43MzQgMTMuODQxYTIgMiAwIDAwLS4zMTQtMi40MkwxMi41OCA5LjU4YTIgMiAwIDAwLTIuNDIxLS4zMTRsLTcuNjU3IDQuNDYxQTEgMSAwIDAwMi4zIDE1LjNsNi40MDMgNi40MDNhMSAxIDAgMDAxLjU3MS0uMjA0eiIgLz4NCiAgPHBhdGggZD0iTTIwIDE1djQiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxN2gtNCIgLz4NCiAgPHBhdGggZD0iTTQgNHY0IiAvPg0KICA8cGF0aCBkPSJtNSAxOCAyLTIiIC8+DQogIDxwYXRoIGQ9Ik02IDZIMiIgLz4NCiAgPHBhdGggZD0ibTcuNjk5IDEwLjcgNS42MDIgNS42MDEiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/broom-sparkles
 * @see https://lucide.dev/icons/broom-sparkles - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BroomSparkles = createLucideIcon('broom-sparkles', __iconNode);

export default BroomSparkles;
