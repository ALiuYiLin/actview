import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M19 22v-6' }],
  ['path', { d: 'M21 12.536V5' }],
  ['path', { d: 'm22 19-3-3-3 3' }],
  ['path', { d: 'M3 12A9 3 0 0 0 14.457 14.886' }],
  ['path', { d: 'M3 5V19A9 3 0 0 0 13.318 21.968' }],
  ['ellipse', { cx: '12', cy: '5', rx: '9', ry: '3' }],
];

/**
 * @component @name DatabaseArrowUp
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xOSAyMnYtNiIgLz4NCiAgPHBhdGggZD0iTTIxIDEyLjUzNlY1IiAvPg0KICA8cGF0aCBkPSJtMjIgMTktMy0zLTMgMyIgLz4NCiAgPHBhdGggZD0iTTMgMTJBOSAzIDAgMCAwIDE0LjQ1NyAxNC44ODYiIC8+DQogIDxwYXRoIGQ9Ik0zIDVWMTlBOSAzIDAgMCAwIDEzLjMxOCAyMS45NjgiIC8+DQogIDxlbGxpcHNlIGN4PSIxMiIgY3k9IjUiIHJ4PSI5IiByeT0iMyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/database-arrow-up
 * @see https://lucide.dev/icons/database-arrow-up - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const DatabaseArrowUp = createLucideIcon('database-arrow-up', __iconNode);

export default DatabaseArrowUp;
