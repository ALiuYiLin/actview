import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  [
    'path',
    {
      d: 'M14.086 18.412A2 2 0 0112.67 19H5v-7.672a2 2 0 01.586-1.414L11.75 3.75a6 6 0 118.49 8.49z',
    },
  ],
  ['path', { d: 'M16 8 2 22' }],
  ['path', { d: 'M17.488 15H9' }],
];

/**
 * @component @name Feather
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNC4wODYgMTguNDEyQTIgMiAwIDAxMTIuNjcgMTlINXYtNy42NzJhMiAyIDAgMDEuNTg2LTEuNDE0TDExLjc1IDMuNzVhNiA2IDAgMTE4LjQ5IDguNDl6IiAvPg0KICA8cGF0aCBkPSJNMTYgOCAyIDIyIiAvPg0KICA8cGF0aCBkPSJNMTcuNDg4IDE1SDkiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/feather
 * @see https://lucide.dev/icons/feather - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Feather = createLucideIcon('feather', __iconNode);

export default Feather;
