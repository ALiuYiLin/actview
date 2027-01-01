import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M4.9 16.1C1 12.2 1 5.8 4.9 1.9' }],
  ['path', { d: 'M7.8 4.7a6.14 6.14 0 0 0-.8 7.5' }],
  ['circle', { cx: '12', cy: '9', r: '2' }],
  ['path', { d: 'M16.2 4.8c2 2 2.26 5.11.8 7.47' }],
  ['path', { d: 'M19.1 1.9a9.96 9.96 0 0 1 0 14.1' }],
  ['path', { d: 'M9.5 18h5' }],
  ['path', { d: 'm8 22 4-11 4 11' }],
];

/**
 * @component @name RadioTower
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik00LjkgMTYuMUMxIDEyLjIgMSA1LjggNC45IDEuOSIgLz4NCiAgPHBhdGggZD0iTTcuOCA0LjdhNi4xNCA2LjE0IDAgMCAwLS44IDcuNSIgLz4NCiAgPGNpcmNsZSBjeD0iMTIiIGN5PSI5IiByPSIyIiAvPg0KICA8cGF0aCBkPSJNMTYuMiA0LjhjMiAyIDIuMjYgNS4xMS44IDcuNDciIC8+DQogIDxwYXRoIGQ9Ik0xOS4xIDEuOWE5Ljk2IDkuOTYgMCAwIDEgMCAxNC4xIiAvPg0KICA8cGF0aCBkPSJNOS41IDE4aDUiIC8+DQogIDxwYXRoIGQ9Im04IDIyIDQtMTEgNCAxMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/radio-tower
 * @see https://lucide.dev/icons/radio-tower - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const RadioTower = createLucideIcon('radio-tower', __iconNode);

export default RadioTower;
