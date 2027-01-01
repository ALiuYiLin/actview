import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '5', cy: '6', r: '3' }],
  ['path', { d: 'M5 9v12' }],
  ['path', { d: 'm15 9-3-3 3-3' }],
  ['path', { d: 'M12 6h5a2 2 0 0 1 2 2v3' }],
  ['path', { d: 'M19 15v6' }],
  ['path', { d: 'M22 18h-6' }],
];

/**
 * @component @name GitPullRequestCreateArrow
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjUiIGN5PSI2IiByPSIzIiAvPg0KICA8cGF0aCBkPSJNNSA5djEyIiAvPg0KICA8cGF0aCBkPSJtMTUgOS0zLTMgMy0zIiAvPg0KICA8cGF0aCBkPSJNMTIgNmg1YTIgMiAwIDAgMSAyIDJ2MyIgLz4NCiAgPHBhdGggZD0iTTE5IDE1djYiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxOGgtNiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/git-pull-request-create-arrow
 * @see https://lucide.dev/icons/git-pull-request-create-arrow - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const GitPullRequestCreateArrow = createLucideIcon('git-pull-request-create-arrow', __iconNode);

export default GitPullRequestCreateArrow;
