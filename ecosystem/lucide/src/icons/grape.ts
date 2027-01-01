import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M22 5V2l-5.89 5.89' }],
  ['circle', { cx: '16.6', cy: '15.89', r: '3' }],
  ['circle', { cx: '8.11', cy: '7.4', r: '3' }],
  ['circle', { cx: '12.35', cy: '11.65', r: '3' }],
  ['circle', { cx: '13.91', cy: '5.85', r: '3' }],
  ['circle', { cx: '18.15', cy: '10.09', r: '3' }],
  ['circle', { cx: '6.56', cy: '13.2', r: '3' }],
  ['circle', { cx: '10.8', cy: '17.44', r: '3' }],
  ['circle', { cx: '5', cy: '19', r: '3' }],
];

/**
 * @component @name Grape
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yMiA1VjJsLTUuODkgNS44OSIgLz4NCiAgPGNpcmNsZSBjeD0iMTYuNiIgY3k9IjE1Ljg5IiByPSIzIiAvPg0KICA8Y2lyY2xlIGN4PSI4LjExIiBjeT0iNy40IiByPSIzIiAvPg0KICA8Y2lyY2xlIGN4PSIxMi4zNSIgY3k9IjExLjY1IiByPSIzIiAvPg0KICA8Y2lyY2xlIGN4PSIxMy45MSIgY3k9IjUuODUiIHI9IjMiIC8+DQogIDxjaXJjbGUgY3g9IjE4LjE1IiBjeT0iMTAuMDkiIHI9IjMiIC8+DQogIDxjaXJjbGUgY3g9IjYuNTYiIGN5PSIxMy4yIiByPSIzIiAvPg0KICA8Y2lyY2xlIGN4PSIxMC44IiBjeT0iMTcuNDQiIHI9IjMiIC8+DQogIDxjaXJjbGUgY3g9IjUiIGN5PSIxOSIgcj0iMyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/grape
 * @see https://lucide.dev/icons/grape - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Grape = createLucideIcon('grape', __iconNode);

export default Grape;
