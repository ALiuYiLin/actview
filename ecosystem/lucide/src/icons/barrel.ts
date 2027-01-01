import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 3a41 41 0 000 18' }],
  ['path', { d: 'M14 3a41 41 0 010 18' }],
  [
    'path',
    {
      d: 'M16.997 21a2 2 0 001.68-.92 15.25 15.25 0 000-16.16 2 2 0 00-1.68-.92h-10a2 2 0 00-1.681.92 15.25 15.25 0 000 16.16 2 2 0 001.681.92z',
    },
  ],
  ['path', { d: 'M3.54 16h16.914' }],
  ['path', { d: 'M3.54 8h16.914' }],
];

/**
 * @component @name Barrel
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAzYTQxIDQxIDAgMDAwIDE4IiAvPg0KICA8cGF0aCBkPSJNMTQgM2E0MSA0MSAwIDAxMCAxOCIgLz4NCiAgPHBhdGggZD0iTTE2Ljk5NyAyMWEyIDIgMCAwMDEuNjgtLjkyIDE1LjI1IDE1LjI1IDAgMDAwLTE2LjE2IDIgMiAwIDAwLTEuNjgtLjkyaC0xMGEyIDIgMCAwMC0xLjY4MS45MiAxNS4yNSAxNS4yNSAwIDAwMCAxNi4xNiAyIDIgMCAwMDEuNjgxLjkyeiIgLz4NCiAgPHBhdGggZD0iTTMuNTQgMTZoMTYuOTE0IiAvPg0KICA8cGF0aCBkPSJNMy41NCA4aDE2LjkxNCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/barrel
 * @see https://lucide.dev/icons/barrel - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Barrel = createLucideIcon('barrel', __iconNode);

export default Barrel;
