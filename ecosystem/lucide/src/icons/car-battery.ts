import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M14 13h4' }],
  ['path', { d: 'M16 15v-4' }],
  ['path', { d: 'M18 5v2' }],
  ['path', { d: 'M6 13h4' }],
  ['path', { d: 'M6 5v2' }],
  ['rect', { x: '2', y: '7', width: '20', height: '12', rx: '2' }],
];

/**
 * @component @name CarBattery
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNCAxM2g0IiAvPg0KICA8cGF0aCBkPSJNMTYgMTV2LTQiIC8+DQogIDxwYXRoIGQ9Ik0xOCA1djIiIC8+DQogIDxwYXRoIGQ9Ik02IDEzaDQiIC8+DQogIDxwYXRoIGQ9Ik02IDV2MiIgLz4NCiAgPHJlY3QgeD0iMiIgeT0iNyIgd2lkdGg9IjIwIiBoZWlnaHQ9IjEyIiByeD0iMiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/car-battery
 * @see https://lucide.dev/icons/car-battery - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const CarBattery = createLucideIcon('car-battery', __iconNode);

export default CarBattery;
