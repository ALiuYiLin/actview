import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '6', cy: '6', r: '3' }],
  ['path', { d: 'M6 9v12' }],
  ['path', { d: 'M13 6h3a2 2 0 0 1 2 2v3' }],
  ['path', { d: 'M18 15v6' }],
  ['path', { d: 'M21 18h-6' }],
];

/**
 * @component @name GitPullRequestCreate
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjYiIGN5PSI2IiByPSIzIiAvPg0KICA8cGF0aCBkPSJNNiA5djEyIiAvPg0KICA8cGF0aCBkPSJNMTMgNmgzYTIgMiAwIDAgMSAyIDJ2MyIgLz4NCiAgPHBhdGggZD0iTTE4IDE1djYiIC8+DQogIDxwYXRoIGQ9Ik0yMSAxOGgtNiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/git-pull-request-create
 * @see https://lucide.dev/icons/git-pull-request-create - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const GitPullRequestCreate = createLucideIcon('git-pull-request-create', __iconNode);

export default GitPullRequestCreate;
