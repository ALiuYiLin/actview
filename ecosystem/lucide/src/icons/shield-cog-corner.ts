import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  [
    'path',
    {
      d: 'M11 22c-3.806-1.45-7-3.966-7-9V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v4',
    },
  ],
  ['path', { d: 'M14.923 16.547 14 16.164' }],
  ['path', { d: 'm14.923 18.843-.923.383' }],
  ['path', { d: 'M16.547 14.923 16.164 14' }],
  ['path', { d: 'm16.547 20.467-.383.924' }],
  ['path', { d: 'm18.843 14.923.383-.923' }],
  ['path', { d: 'm19.225 21.391-.382-.924' }],
  ['path', { d: 'm20.467 16.547.923-.383' }],
  ['path', { d: 'm20.467 18.843.923.383' }],
  ['circle', { cx: '17.695', cy: '17.695', r: '3' }],
];

/**
 * @component @name ShieldCogCorner
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSAyMmMtMy44MDYtMS40NS03LTMuOTY2LTctOVY2YTEgMSAwIDAgMSAxLTFjMiAwIDQuNS0xLjIgNi4yNC0yLjcyYTEuMTcgMS4xNyAwIDAgMSAxLjUyIDBDMTQuNTEgMy44MSAxNyA1IDE5IDVhMSAxIDAgMCAxIDEgMXY0IiAvPg0KICA8cGF0aCBkPSJNMTQuOTIzIDE2LjU0NyAxNCAxNi4xNjQiIC8+DQogIDxwYXRoIGQ9Im0xNC45MjMgMTguODQzLS45MjMuMzgzIiAvPg0KICA8cGF0aCBkPSJNMTYuNTQ3IDE0LjkyMyAxNi4xNjQgMTQiIC8+DQogIDxwYXRoIGQ9Im0xNi41NDcgMjAuNDY3LS4zODMuOTI0IiAvPg0KICA8cGF0aCBkPSJtMTguODQzIDE0LjkyMy4zODMtLjkyMyIgLz4NCiAgPHBhdGggZD0ibTE5LjIyNSAyMS4zOTEtLjM4Mi0uOTI0IiAvPg0KICA8cGF0aCBkPSJtMjAuNDY3IDE2LjU0Ny45MjMtLjM4MyIgLz4NCiAgPHBhdGggZD0ibTIwLjQ2NyAxOC44NDMuOTIzLjM4MyIgLz4NCiAgPGNpcmNsZSBjeD0iMTcuNjk1IiBjeT0iMTcuNjk1IiByPSIzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/shield-cog-corner
 * @see https://lucide.dev/icons/shield-cog-corner - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ShieldCogCorner = createLucideIcon('shield-cog-corner', __iconNode);

export default ShieldCogCorner;
