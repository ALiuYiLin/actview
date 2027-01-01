import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 12v-2' }],
  ['path', { d: 'M12 18v-2' }],
  ['path', { d: 'M16 12v-2' }],
  ['path', { d: 'M16 18v-2' }],
  ['path', { d: 'M2 11h1.5' }],
  ['path', { d: 'M20 18v-2' }],
  ['path', { d: 'M20.5 11H22' }],
  ['path', { d: 'M4 18v-2' }],
  ['path', { d: 'M8 12v-2' }],
  ['path', { d: 'M8 18v-2' }],
  ['rect', { x: '2', y: '6', width: '20', height: '10', rx: '2' }],
];

/**
 * @component @name MemoryStick
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxMnYtMiIgLz4NCiAgPHBhdGggZD0iTTEyIDE4di0yIiAvPg0KICA8cGF0aCBkPSJNMTYgMTJ2LTIiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxOHYtMiIgLz4NCiAgPHBhdGggZD0iTTIgMTFoMS41IiAvPg0KICA8cGF0aCBkPSJNMjAgMTh2LTIiIC8+DQogIDxwYXRoIGQ9Ik0yMC41IDExSDIyIiAvPg0KICA8cGF0aCBkPSJNNCAxOHYtMiIgLz4NCiAgPHBhdGggZD0iTTggMTJ2LTIiIC8+DQogIDxwYXRoIGQ9Ik04IDE4di0yIiAvPg0KICA8cmVjdCB4PSIyIiB5PSI2IiB3aWR0aD0iMjAiIGhlaWdodD0iMTAiIHJ4PSIyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/memory-stick
 * @see https://lucide.dev/icons/memory-stick - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const MemoryStick = createLucideIcon('memory-stick', __iconNode);

export default MemoryStick;
