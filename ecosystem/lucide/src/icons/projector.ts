import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M5 7 3 5' }],
  ['path', { d: 'M9 6V3' }],
  ['path', { d: 'm13 7 2-2' }],
  ['circle', { cx: '9', cy: '13', r: '3' }],
  [
    'path',
    { d: 'M11.83 12H20a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.17' },
  ],
  ['path', { d: 'M16 16h2' }],
];

/**
 * @component @name Projector
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik01IDcgMyA1IiAvPg0KICA8cGF0aCBkPSJNOSA2VjMiIC8+DQogIDxwYXRoIGQ9Im0xMyA3IDItMiIgLz4NCiAgPGNpcmNsZSBjeD0iOSIgY3k9IjEzIiByPSIzIiAvPg0KICA8cGF0aCBkPSJNMTEuODMgMTJIMjBhMiAyIDAgMCAxIDIgMnY0YTIgMiAwIDAgMS0yIDJINGEyIDIgMCAwIDEtMi0ydi00YTIgMiAwIDAgMSAyLTJoMi4xNyIgLz4NCiAgPHBhdGggZD0iTTE2IDE2aDIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/projector
 * @see https://lucide.dev/icons/projector - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Projector = createLucideIcon('projector', __iconNode);

export default Projector;
