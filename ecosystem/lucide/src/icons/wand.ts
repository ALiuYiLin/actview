import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M15 4V2' }],
  ['path', { d: 'M15 16v-2' }],
  ['path', { d: 'M8 9h2' }],
  ['path', { d: 'M20 9h2' }],
  ['path', { d: 'M17.8 11.8 19 13' }],
  ['path', { d: 'M15 9h.01' }],
  ['path', { d: 'M17.8 6.2 19 5' }],
  ['path', { d: 'm3 21 9-9' }],
  ['path', { d: 'M12.2 6.2 11 5' }],
];

/**
 * @component @name Wand
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNSA0VjIiIC8+DQogIDxwYXRoIGQ9Ik0xNSAxNnYtMiIgLz4NCiAgPHBhdGggZD0iTTggOWgyIiAvPg0KICA8cGF0aCBkPSJNMjAgOWgyIiAvPg0KICA8cGF0aCBkPSJNMTcuOCAxMS44IDE5IDEzIiAvPg0KICA8cGF0aCBkPSJNMTUgOWguMDEiIC8+DQogIDxwYXRoIGQ9Ik0xNy44IDYuMiAxOSA1IiAvPg0KICA8cGF0aCBkPSJtMyAyMSA5LTkiIC8+DQogIDxwYXRoIGQ9Ik0xMi4yIDYuMiAxMSA1IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/wand
 * @see https://lucide.dev/icons/wand - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Wand = createLucideIcon('wand', __iconNode);

export default Wand;
