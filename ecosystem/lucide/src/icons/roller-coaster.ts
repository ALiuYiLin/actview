import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M6 19V5' }],
  ['path', { d: 'M10 19V6.8' }],
  ['path', { d: 'M14 19v-7.8' }],
  ['path', { d: 'M18 5v4' }],
  ['path', { d: 'M18 19v-6' }],
  ['path', { d: 'M22 19V9' }],
  ['path', { d: 'M2 19V9a4 4 0 0 1 4-4c2 0 4 1.33 6 4s4 4 6 4a4 4 0 1 0-3-6.65' }],
];

/**
 * @component @name RollerCoaster
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik02IDE5VjUiIC8+DQogIDxwYXRoIGQ9Ik0xMCAxOVY2LjgiIC8+DQogIDxwYXRoIGQ9Ik0xNCAxOXYtNy44IiAvPg0KICA8cGF0aCBkPSJNMTggNXY0IiAvPg0KICA8cGF0aCBkPSJNMTggMTl2LTYiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxOVY5IiAvPg0KICA8cGF0aCBkPSJNMiAxOVY5YTQgNCAwIDAgMSA0LTRjMiAwIDQgMS4zMyA2IDRzNCA0IDYgNGE0IDQgMCAxIDAtMy02LjY1IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/roller-coaster
 * @see https://lucide.dev/icons/roller-coaster - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const RollerCoaster = createLucideIcon('roller-coaster', __iconNode);

export default RollerCoaster;
