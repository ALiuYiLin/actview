import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 2v8' }],
  ['path', { d: 'M12.8 21.6A2 2 0 1 0 14 18H2' }],
  ['path', { d: 'M17.5 10a2.5 2.5 0 1 1 2 4H2' }],
  ['path', { d: 'm6 6 4 4 4-4' }],
];

/**
 * @component @name WindArrowDown
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAydjgiIC8+DQogIDxwYXRoIGQ9Ik0xMi44IDIxLjZBMiAyIDAgMSAwIDE0IDE4SDIiIC8+DQogIDxwYXRoIGQ9Ik0xNy41IDEwYTIuNSAyLjUgMCAxIDEgMiA0SDIiIC8+DQogIDxwYXRoIGQ9Im02IDYgNCA0IDQtNCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/wind-arrow-down
 * @see https://lucide.dev/icons/wind-arrow-down - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const WindArrowDown = createLucideIcon('wind-arrow-down', __iconNode);

export default WindArrowDown;
