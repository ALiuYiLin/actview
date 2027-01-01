import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '5', cy: '6', r: '3' }],
  ['path', { d: 'M5 9v6' }],
  ['circle', { cx: '5', cy: '18', r: '3' }],
  ['path', { d: 'M12 3v18' }],
  ['circle', { cx: '19', cy: '6', r: '3' }],
  ['path', { d: 'M16 15.7A9 9 0 0 0 19 9' }],
];

/**
 * @component @name GitGraph
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjUiIGN5PSI2IiByPSIzIiAvPg0KICA8cGF0aCBkPSJNNSA5djYiIC8+DQogIDxjaXJjbGUgY3g9IjUiIGN5PSIxOCIgcj0iMyIgLz4NCiAgPHBhdGggZD0iTTEyIDN2MTgiIC8+DQogIDxjaXJjbGUgY3g9IjE5IiBjeT0iNiIgcj0iMyIgLz4NCiAgPHBhdGggZD0iTTE2IDE1LjdBOSA5IDAgMCAwIDE5IDkiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/git-graph
 * @see https://lucide.dev/icons/git-graph - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const GitGraph = createLucideIcon('git-graph', __iconNode);

export default GitGraph;
