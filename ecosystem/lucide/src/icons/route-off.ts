import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '6', cy: '19', r: '3' }],
  ['path', { d: 'M9 19h8.5c.4 0 .9-.1 1.3-.2' }],
  ['path', { d: 'M5.2 5.2A3.5 3.53 0 0 0 6.5 12H12' }],
  ['path', { d: 'm2 2 20 20' }],
  ['path', { d: 'M21 15.3a3.5 3.5 0 0 0-3.3-3.3' }],
  ['path', { d: 'M15 5h-4.3' }],
  ['circle', { cx: '18', cy: '5', r: '3' }],
];

/**
 * @component @name RouteOff
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjYiIGN5PSIxOSIgcj0iMyIgLz4NCiAgPHBhdGggZD0iTTkgMTloOC41Yy40IDAgLjktLjEgMS4zLS4yIiAvPg0KICA8cGF0aCBkPSJNNS4yIDUuMkEzLjUgMy41MyAwIDAgMCA2LjUgMTJIMTIiIC8+DQogIDxwYXRoIGQ9Im0yIDIgMjAgMjAiIC8+DQogIDxwYXRoIGQ9Ik0yMSAxNS4zYTMuNSAzLjUgMCAwIDAtMy4zLTMuMyIgLz4NCiAgPHBhdGggZD0iTTE1IDVoLTQuMyIgLz4NCiAgPGNpcmNsZSBjeD0iMTgiIGN5PSI1IiByPSIzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/route-off
 * @see https://lucide.dev/icons/route-off - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const RouteOff = createLucideIcon('route-off', __iconNode);

export default RouteOff;
