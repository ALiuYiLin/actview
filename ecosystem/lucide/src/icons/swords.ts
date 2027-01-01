import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['polyline', { points: '14.5 17.5 3 6 3 3 6 3 17.5 14.5' }],
  ['line', { x1: '13', x2: '19', y1: '19', y2: '13' }],
  ['line', { x1: '16', x2: '20', y1: '16', y2: '20' }],
  ['line', { x1: '19', x2: '21', y1: '21', y2: '19' }],
  ['polyline', { points: '14.5 6.5 18 3 21 3 21 6 17.5 9.5' }],
  ['line', { x1: '5', x2: '9', y1: '14', y2: '18' }],
  ['line', { x1: '7', x2: '4', y1: '17', y2: '20' }],
  ['line', { x1: '3', x2: '5', y1: '19', y2: '21' }],
];

/**
 * @component @name Swords
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwb2x5bGluZSBwb2ludHM9IjE0LjUgMTcuNSAzIDYgMyAzIDYgMyAxNy41IDE0LjUiIC8+DQogIDxsaW5lIHgxPSIxMyIgeDI9IjE5IiB5MT0iMTkiIHkyPSIxMyIgLz4NCiAgPGxpbmUgeDE9IjE2IiB4Mj0iMjAiIHkxPSIxNiIgeTI9IjIwIiAvPg0KICA8bGluZSB4MT0iMTkiIHgyPSIyMSIgeTE9IjIxIiB5Mj0iMTkiIC8+DQogIDxwb2x5bGluZSBwb2ludHM9IjE0LjUgNi41IDE4IDMgMjEgMyAyMSA2IDE3LjUgOS41IiAvPg0KICA8bGluZSB4MT0iNSIgeDI9IjkiIHkxPSIxNCIgeTI9IjE4IiAvPg0KICA8bGluZSB4MT0iNyIgeDI9IjQiIHkxPSIxNyIgeTI9IjIwIiAvPg0KICA8bGluZSB4MT0iMyIgeDI9IjUiIHkxPSIxOSIgeTI9IjIxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/swords
 * @see https://lucide.dev/icons/swords - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Swords = createLucideIcon('swords', __iconNode);

export default Swords;
