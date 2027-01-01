import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 12H5a2 2 0 0 0-2 2v5' }],
  ['path', { d: 'M15 19h7' }],
  ['path', { d: 'M16 19V2' }],
  [
    'path',
    { d: 'M6 12V7a2 2 0 0 1 2-2h2.172a2 2 0 0 1 1.414.586l3.828 3.828A2 2 0 0 1 16 10.828' },
  ],
  ['path', { d: 'M7 19h4' }],
  ['circle', { cx: '13', cy: '19', r: '2' }],
  ['circle', { cx: '5', cy: '19', r: '2' }],
];

/**
 * @component @name Forklift
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxMkg1YTIgMiAwIDAgMC0yIDJ2NSIgLz4NCiAgPHBhdGggZD0iTTE1IDE5aDciIC8+DQogIDxwYXRoIGQ9Ik0xNiAxOVYyIiAvPg0KICA8cGF0aCBkPSJNNiAxMlY3YTIgMiAwIDAgMSAyLTJoMi4xNzJhMiAyIDAgMCAxIDEuNDE0LjU4NmwzLjgyOCAzLjgyOEEyIDIgMCAwIDEgMTYgMTAuODI4IiAvPg0KICA8cGF0aCBkPSJNNyAxOWg0IiAvPg0KICA8Y2lyY2xlIGN4PSIxMyIgY3k9IjE5IiByPSIyIiAvPg0KICA8Y2lyY2xlIGN4PSI1IiBjeT0iMTkiIHI9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/forklift
 * @see https://lucide.dev/icons/forklift - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Forklift = createLucideIcon('forklift', __iconNode);

export default Forklift;
