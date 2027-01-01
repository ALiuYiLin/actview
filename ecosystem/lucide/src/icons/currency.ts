import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '8' }],
  ['line', { x1: '3', x2: '6', y1: '3', y2: '6' }],
  ['line', { x1: '21', x2: '18', y1: '3', y2: '6' }],
  ['line', { x1: '3', x2: '6', y1: '21', y2: '18' }],
  ['line', { x1: '21', x2: '18', y1: '21', y2: '18' }],
];

/**
 * @component @name Currency
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjgiIC8+DQogIDxsaW5lIHgxPSIzIiB4Mj0iNiIgeTE9IjMiIHkyPSI2IiAvPg0KICA8bGluZSB4MT0iMjEiIHgyPSIxOCIgeTE9IjMiIHkyPSI2IiAvPg0KICA8bGluZSB4MT0iMyIgeDI9IjYiIHkxPSIyMSIgeTI9IjE4IiAvPg0KICA8bGluZSB4MT0iMjEiIHgyPSIxOCIgeTE9IjIxIiB5Mj0iMTgiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/currency
 * @see https://lucide.dev/icons/currency - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Currency = createLucideIcon('currency', __iconNode);

export default Currency;
