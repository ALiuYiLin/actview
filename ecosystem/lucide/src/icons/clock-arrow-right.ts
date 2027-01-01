import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 6v6l2 1' }],
  ['path', { d: 'M13.5 21.885A10 10 0 1 1 22 12' }],
  ['path', { d: 'M14 18h8' }],
  ['path', { d: 'm18 22 4-4-4-4' }],
];

/**
 * @component @name ClockArrowRight
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiA2djZsMiAxIiAvPg0KICA8cGF0aCBkPSJNMTMuNSAyMS44ODVBMTAgMTAgMCAxIDEgMjIgMTIiIC8+DQogIDxwYXRoIGQ9Ik0xNCAxOGg4IiAvPg0KICA8cGF0aCBkPSJtMTggMjIgNC00LTQtNCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/clock-arrow-right
 * @see https://lucide.dev/icons/clock-arrow-right - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ClockArrowRight = createLucideIcon('clock-arrow-right', __iconNode);

export default ClockArrowRight;
