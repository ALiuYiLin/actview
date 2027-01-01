import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 10v4' }],
  ['path', { d: 'M14 10v4' }],
  ['path', { d: 'M22 14v-4' }],
  ['path', { d: 'M6 10v4' }],
  ['rect', { x: '2', y: '6', width: '16', height: '12', rx: '2' }],
];

/**
 * @component @name BatteryFull
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAxMHY0IiAvPg0KICA8cGF0aCBkPSJNMTQgMTB2NCIgLz4NCiAgPHBhdGggZD0iTTIyIDE0di00IiAvPg0KICA8cGF0aCBkPSJNNiAxMHY0IiAvPg0KICA8cmVjdCB4PSIyIiB5PSI2IiB3aWR0aD0iMTYiIGhlaWdodD0iMTIiIHJ4PSIyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/battery-full
 * @see https://lucide.dev/icons/battery-full - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BatteryFull = createLucideIcon('battery-full', __iconNode);

export default BatteryFull;
