import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '6', cy: '6', r: '3' }],
  ['path', { d: 'M6 9v12' }],
  ['path', { d: 'm21 3-6 6' }],
  ['path', { d: 'm21 9-6-6' }],
  ['path', { d: 'M18 11.5V15' }],
  ['circle', { cx: '18', cy: '18', r: '3' }],
];

/**
 * @component @name GitPullRequestClosed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjYiIGN5PSI2IiByPSIzIiAvPg0KICA8cGF0aCBkPSJNNiA5djEyIiAvPg0KICA8cGF0aCBkPSJtMjEgMy02IDYiIC8+DQogIDxwYXRoIGQ9Im0yMSA5LTYtNiIgLz4NCiAgPHBhdGggZD0iTTE4IDExLjVWMTUiIC8+DQogIDxjaXJjbGUgY3g9IjE4IiBjeT0iMTgiIHI9IjMiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/git-pull-request-closed
 * @see https://lucide.dev/icons/git-pull-request-closed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const GitPullRequestClosed = createLucideIcon('git-pull-request-closed', __iconNode);

export default GitPullRequestClosed;
