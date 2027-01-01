import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 2v14' }],
  ['path', { d: 'm19 9-7 7-7-7' }],
  ['circle', { cx: '12', cy: '21', r: '1' }],
];

/**
 * @component @name ArrowDownToDot
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAydjE0IiAvPg0KICA8cGF0aCBkPSJtMTkgOS03IDctNy03IiAvPg0KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjIxIiByPSIxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/arrow-down-to-dot
 * @see https://lucide.dev/icons/arrow-down-to-dot - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ArrowDownToDot = createLucideIcon('arrow-down-to-dot', __iconNode);

export default ArrowDownToDot;
