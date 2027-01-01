import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M21 11.693V5' }],
  ['path', { d: 'm22 22-1.875-1.875' }],
  ['path', { d: 'M3 12a9 3 0 0 0 8.697 2.998' }],
  ['path', { d: 'M3 5v14a9 3 0 0 0 9.28 2.999' }],
  ['circle', { cx: '18', cy: '18', r: '3' }],
  ['ellipse', { cx: '12', cy: '5', rx: '9', ry: '3' }],
];

/**
 * @component @name DatabaseSearch
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yMSAxMS42OTNWNSIgLz4NCiAgPHBhdGggZD0ibTIyIDIyLTEuODc1LTEuODc1IiAvPg0KICA8cGF0aCBkPSJNMyAxMmE5IDMgMCAwIDAgOC42OTcgMi45OTgiIC8+DQogIDxwYXRoIGQ9Ik0zIDV2MTRhOSAzIDAgMCAwIDkuMjggMi45OTkiIC8+DQogIDxjaXJjbGUgY3g9IjE4IiBjeT0iMTgiIHI9IjMiIC8+DQogIDxlbGxpcHNlIGN4PSIxMiIgY3k9IjUiIHJ4PSI5IiByeT0iMyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/database-search
 * @see https://lucide.dev/icons/database-search - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const DatabaseSearch = createLucideIcon('database-search', __iconNode);

export default DatabaseSearch;
