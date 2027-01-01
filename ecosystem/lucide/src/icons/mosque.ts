import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12.268 2a2 2 0 003.465 2' }],
  ['path', { d: 'M14 5 L14 8' }],
  ['path', { d: 'M16 22v-3a2 2 0 00-4 0v3' }],
  [
    'path',
    {
      d: 'M21 13c-.662-1.497-1.666-2.753-2.9-3.63C16.825 8.47 15.422 8 14 8s-2.826.47-4.1 1.37C8.668 10.248 7.663 11.504 7 13z',
    },
  ],
  ['path', { d: 'M3 9h4' }],
  ['path', { d: 'M7 22V6a5 5 0 00-2-4 5 5 0 00-2 4v14a2 2 0 002 2h14a2 2 0 002-2v-7' }],
];

/**
 * @component @name Mosque
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMi4yNjggMmEyIDIgMCAwMDMuNDY1IDIiIC8+DQogIDxwYXRoIGQ9Ik0xNCA1IEwxNCA4IiAvPg0KICA8cGF0aCBkPSJNMTYgMjJ2LTNhMiAyIDAgMDAtNCAwdjMiIC8+DQogIDxwYXRoIGQ9Ik0yMSAxM2MtLjY2Mi0xLjQ5Ny0xLjY2Ni0yLjc1My0yLjktMy42M0MxNi44MjUgOC40NyAxNS40MjIgOCAxNCA4cy0yLjgyNi40Ny00LjEgMS4zN0M4LjY2OCAxMC4yNDggNy42NjMgMTEuNTA0IDcgMTN6IiAvPg0KICA8cGF0aCBkPSJNMyA5aDQiIC8+DQogIDxwYXRoIGQ9Ik03IDIyVjZhNSA1IDAgMDAtMi00IDUgNSAwIDAwLTIgNHYxNGEyIDIgMCAwMDIgMmgxNGEyIDIgMCAwMDItMnYtNyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/mosque
 * @see https://lucide.dev/icons/mosque - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Mosque = createLucideIcon('mosque', __iconNode);

export default Mosque;
