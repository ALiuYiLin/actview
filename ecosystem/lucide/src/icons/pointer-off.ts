import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 4.5V4a2 2 0 0 0-2.41-1.957' }],
  ['path', { d: 'M13.9 8.4a2 2 0 0 0-1.26-1.295' }],
  ['path', { d: 'M21.7 16.2A8 8 0 0 0 22 14v-3a2 2 0 1 0-4 0v-1a2 2 0 0 0-3.63-1.158' }],
  [
    'path',
    { d: 'm7 15-1.8-1.8a2 2 0 0 0-2.79 2.86L6 19.7a7.74 7.74 0 0 0 6 2.3h2a8 8 0 0 0 5.657-2.343' },
  ],
  ['path', { d: 'M6 6v8' }],
  ['path', { d: 'm2 2 20 20' }],
];

/**
 * @component @name PointerOff
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCA0LjVWNGEyIDIgMCAwIDAtMi40MS0xLjk1NyIgLz4NCiAgPHBhdGggZD0iTTEzLjkgOC40YTIgMiAwIDAgMC0xLjI2LTEuMjk1IiAvPg0KICA8cGF0aCBkPSJNMjEuNyAxNi4yQTggOCAwIDAgMCAyMiAxNHYtM2EyIDIgMCAxIDAtNCAwdi0xYTIgMiAwIDAgMC0zLjYzLTEuMTU4IiAvPg0KICA8cGF0aCBkPSJtNyAxNS0xLjgtMS44YTIgMiAwIDAgMC0yLjc5IDIuODZMNiAxOS43YTcuNzQgNy43NCAwIDAgMCA2IDIuM2gyYTggOCAwIDAgMCA1LjY1Ny0yLjM0MyIgLz4NCiAgPHBhdGggZD0iTTYgNnY4IiAvPg0KICA8cGF0aCBkPSJtMiAyIDIwIDIwIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/pointer-off
 * @see https://lucide.dev/icons/pointer-off - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PointerOff = createLucideIcon('pointer-off', __iconNode);

export default PointerOff;
