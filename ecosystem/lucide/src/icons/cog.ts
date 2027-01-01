import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M11 10.27 7 3.34' }],
  ['path', { d: 'm11 13.73-4 6.93' }],
  ['path', { d: 'M12 22v-2' }],
  ['path', { d: 'M12 2v2' }],
  ['path', { d: 'M14 12h8' }],
  ['path', { d: 'm17 20.66-1-1.73' }],
  ['path', { d: 'm17 3.34-1 1.73' }],
  ['path', { d: 'M2 12h2' }],
  ['path', { d: 'm20.66 17-1.73-1' }],
  ['path', { d: 'm20.66 7-1.73 1' }],
  ['path', { d: 'm3.34 17 1.73-1' }],
  ['path', { d: 'm3.34 7 1.73 1' }],
  ['circle', { cx: '12', cy: '12', r: '2' }],
  ['circle', { cx: '12', cy: '12', r: '8' }],
];

/**
 * @component @name Cog
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSAxMC4yNyA3IDMuMzQiIC8+DQogIDxwYXRoIGQ9Im0xMSAxMy43My00IDYuOTMiIC8+DQogIDxwYXRoIGQ9Ik0xMiAyMnYtMiIgLz4NCiAgPHBhdGggZD0iTTEyIDJ2MiIgLz4NCiAgPHBhdGggZD0iTTE0IDEyaDgiIC8+DQogIDxwYXRoIGQ9Im0xNyAyMC42Ni0xLTEuNzMiIC8+DQogIDxwYXRoIGQ9Im0xNyAzLjM0LTEgMS43MyIgLz4NCiAgPHBhdGggZD0iTTIgMTJoMiIgLz4NCiAgPHBhdGggZD0ibTIwLjY2IDE3LTEuNzMtMSIgLz4NCiAgPHBhdGggZD0ibTIwLjY2IDctMS43MyAxIiAvPg0KICA8cGF0aCBkPSJtMy4zNCAxNyAxLjczLTEiIC8+DQogIDxwYXRoIGQ9Im0zLjM0IDcgMS43MyAxIiAvPg0KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIyIiAvPg0KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSI4IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/cog
 * @see https://lucide.dev/icons/cog - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Cog = createLucideIcon('cog', __iconNode);

export default Cog;
