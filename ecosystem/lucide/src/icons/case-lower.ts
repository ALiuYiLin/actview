import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 9v7' }],
  ['path', { d: 'M14 6v10' }],
  ['circle', { cx: '17.5', cy: '12.5', r: '3.5' }],
  ['circle', { cx: '6.5', cy: '12.5', r: '3.5' }],
];

/**
 * @component @name CaseLower
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCA5djciIC8+DQogIDxwYXRoIGQ9Ik0xNCA2djEwIiAvPg0KICA8Y2lyY2xlIGN4PSIxNy41IiBjeT0iMTIuNSIgcj0iMy41IiAvPg0KICA8Y2lyY2xlIGN4PSI2LjUiIGN5PSIxMi41IiByPSIzLjUiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/case-lower
 * @see https://lucide.dev/icons/case-lower - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const CaseLower = createLucideIcon('case-lower', __iconNode);

export default CaseLower;
