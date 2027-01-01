import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M16 12v4' }],
  ['path', { d: 'M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2' }],
  [
    'path',
    {
      d: 'M17 6a2 2 0 011.414.586l3 3A2 2 0 0122 11v8a2 2 0 01-2 2H4a2 2 0 01-2-2v-8a2 2 0 01.586-1.414l3-3A2 2 0 017 6z',
    },
  ],
  ['path', { d: 'M2 14h20' }],
  ['path', { d: 'M8 12v4' }],
];

/**
 * @component @name Toolbox
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNiAxMnY0IiAvPg0KICA8cGF0aCBkPSJNMTYgNlY0YTIgMiAwIDAwLTItMmgtNGEyIDIgMCAwMC0yIDJ2MiIgLz4NCiAgPHBhdGggZD0iTTE3IDZhMiAyIDAgMDExLjQxNC41ODZsMyAzQTIgMiAwIDAxMjIgMTF2OGEyIDIgMCAwMS0yIDJINGEyIDIgMCAwMS0yLTJ2LThhMiAyIDAgMDEuNTg2LTEuNDE0bDMtM0EyIDIgMCAwMTcgNnoiIC8+DQogIDxwYXRoIGQ9Ik0yIDE0aDIwIiAvPg0KICA8cGF0aCBkPSJNOCAxMnY0IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/toolbox
 * @see https://lucide.dev/icons/toolbox - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Toolbox = createLucideIcon('toolbox', __iconNode);

export default Toolbox;
