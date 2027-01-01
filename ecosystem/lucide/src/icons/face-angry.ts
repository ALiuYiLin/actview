import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M15 11V9.416' }],
  ['path', { d: 'M17 9a5 5 0 00-3 1' }],
  ['path', { d: 'M7 9a5 5 0 013 1' }],
  ['path', { d: 'M9 11V9.416' }],
  ['path', { d: 'M9 16a5 5 0 016.001 0' }],
  ['circle', { cx: '12', cy: '12', r: '10' }],
];

/**
 * @component @name FaceAngry
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNSAxMVY5LjQxNiIgLz4NCiAgPHBhdGggZD0iTTE3IDlhNSA1IDAgMDAtMyAxIiAvPg0KICA8cGF0aCBkPSJNNyA5YTUgNSAwIDAxMyAxIiAvPg0KICA8cGF0aCBkPSJNOSAxMVY5LjQxNiIgLz4NCiAgPHBhdGggZD0iTTkgMTZhNSA1IDAgMDE2LjAwMSAwIiAvPg0KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/face-angry
 * @see https://lucide.dev/icons/face-angry - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const FaceAngry = createLucideIcon('face-angry', __iconNode);

export default FaceAngry;
