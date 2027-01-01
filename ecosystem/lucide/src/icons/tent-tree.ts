import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '4', cy: '4', r: '2' }],
  ['path', { d: 'm14 5 3-3 3 3' }],
  ['path', { d: 'm14 10 3-3 3 3' }],
  ['path', { d: 'M17 14V2' }],
  ['path', { d: 'M17 14H7l-5 8h20Z' }],
  ['path', { d: 'M8 14v8' }],
  ['path', { d: 'm9 14 5 8' }],
];

/**
 * @component @name TentTree
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjQiIGN5PSI0IiByPSIyIiAvPg0KICA8cGF0aCBkPSJtMTQgNSAzLTMgMyAzIiAvPg0KICA8cGF0aCBkPSJtMTQgMTAgMy0zIDMgMyIgLz4NCiAgPHBhdGggZD0iTTE3IDE0VjIiIC8+DQogIDxwYXRoIGQ9Ik0xNyAxNEg3bC01IDhoMjBaIiAvPg0KICA8cGF0aCBkPSJNOCAxNHY4IiAvPg0KICA8cGF0aCBkPSJtOSAxNCA1IDgiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/tent-tree
 * @see https://lucide.dev/icons/tent-tree - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TentTree = createLucideIcon('tent-tree', __iconNode);

export default TentTree;
