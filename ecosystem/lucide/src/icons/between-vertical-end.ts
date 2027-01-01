import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '7', height: '13', x: '3', y: '3', rx: '1' }],
  ['path', { d: 'm9 22 3-3 3 3' }],
  ['rect', { width: '7', height: '13', x: '14', y: '3', rx: '1' }],
];

/**
 * @component @name BetweenVerticalEnd
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSI3IiBoZWlnaHQ9IjEzIiB4PSIzIiB5PSIzIiByeD0iMSIgLz4NCiAgPHBhdGggZD0ibTkgMjIgMy0zIDMgMyIgLz4NCiAgPHJlY3Qgd2lkdGg9IjciIGhlaWdodD0iMTMiIHg9IjE0IiB5PSIzIiByeD0iMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/between-vertical-end
 * @see https://lucide.dev/icons/between-vertical-end - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BetweenVerticalEnd = createLucideIcon('between-vertical-end', __iconNode);

export default BetweenVerticalEnd;
