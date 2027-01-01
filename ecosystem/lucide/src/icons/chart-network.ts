import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm13.11 7.664 1.78 2.672' }],
  ['path', { d: 'm14.162 12.788-3.324 1.424' }],
  ['path', { d: 'm20 4-6.06 1.515' }],
  ['path', { d: 'M3 3v16a2 2 0 0 0 2 2h16' }],
  ['circle', { cx: '12', cy: '6', r: '2' }],
  ['circle', { cx: '16', cy: '12', r: '2' }],
  ['circle', { cx: '9', cy: '15', r: '2' }],
];

/**
 * @component @name ChartNetwork
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xMy4xMSA3LjY2NCAxLjc4IDIuNjcyIiAvPg0KICA8cGF0aCBkPSJtMTQuMTYyIDEyLjc4OC0zLjMyNCAxLjQyNCIgLz4NCiAgPHBhdGggZD0ibTIwIDQtNi4wNiAxLjUxNSIgLz4NCiAgPHBhdGggZD0iTTMgM3YxNmEyIDIgMCAwIDAgMiAyaDE2IiAvPg0KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjYiIHI9IjIiIC8+DQogIDxjaXJjbGUgY3g9IjE2IiBjeT0iMTIiIHI9IjIiIC8+DQogIDxjaXJjbGUgY3g9IjkiIGN5PSIxNSIgcj0iMiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/chart-network
 * @see https://lucide.dev/icons/chart-network - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ChartNetwork = createLucideIcon('chart-network', __iconNode);

export default ChartNetwork;
