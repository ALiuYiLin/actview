import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 3H8' }],
  ['path', { d: 'm15.007 5.008 3.987 3.986' }],
  ['path', { d: 'M20 15v4' }],
  [
    'path',
    {
      d: 'M21.174 6.813a2.82 2.82 0 0 0-3.986-3.987L3.842 16.175a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z',
    },
  ],
  ['path', { d: 'M22 17h-4' }],
  ['path', { d: 'M4 5v4' }],
  ['path', { d: 'M6 7H2' }],
  ['path', { d: 'M9 2v2' }],
];

/**
 * @component @name PencilSparkles
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAzSDgiIC8+DQogIDxwYXRoIGQ9Im0xNS4wMDcgNS4wMDggMy45ODcgMy45ODYiIC8+DQogIDxwYXRoIGQ9Ik0yMCAxNXY0IiAvPg0KICA8cGF0aCBkPSJNMjEuMTc0IDYuODEzYTIuODIgMi44MiAwIDAgMC0zLjk4Ni0zLjk4N0wzLjg0MiAxNi4xNzVhMiAyIDAgMCAwLS41LjgzbC0xLjMyMSA0LjM1MmEuNS41IDAgMCAwIC42MjMuNjIybDQuMzUzLTEuMzJhMiAyIDAgMCAwIC44My0uNDk3eiIgLz4NCiAgPHBhdGggZD0iTTIyIDE3aC00IiAvPg0KICA8cGF0aCBkPSJNNCA1djQiIC8+DQogIDxwYXRoIGQ9Ik02IDdIMiIgLz4NCiAgPHBhdGggZD0iTTkgMnYyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/pencil-sparkles
 * @see https://lucide.dev/icons/pencil-sparkles - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PencilSparkles = createLucideIcon('pencil-sparkles', __iconNode);

export default PencilSparkles;
