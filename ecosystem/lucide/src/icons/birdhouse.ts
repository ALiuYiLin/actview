import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 18v4' }],
  ['path', { d: 'm17 18 1.956-11.468' }],
  ['path', { d: 'm3 8 7.82-5.615a2 2 0 0 1 2.36 0L21 8' }],
  ['path', { d: 'M4 18h16' }],
  ['path', { d: 'M7 18 5.044 6.532' }],
  ['circle', { cx: '12', cy: '10', r: '2' }],
];

/**
 * @component @name Birdhouse
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxOHY0IiAvPg0KICA8cGF0aCBkPSJtMTcgMTggMS45NTYtMTEuNDY4IiAvPg0KICA8cGF0aCBkPSJtMyA4IDcuODItNS42MTVhMiAyIDAgMCAxIDIuMzYgMEwyMSA4IiAvPg0KICA8cGF0aCBkPSJNNCAxOGgxNiIgLz4NCiAgPHBhdGggZD0iTTcgMTggNS4wNDQgNi41MzIiIC8+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTAiIHI9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/birdhouse
 * @see https://lucide.dev/icons/birdhouse - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Birdhouse = createLucideIcon('birdhouse', __iconNode);

export default Birdhouse;
