import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M5.42 9.42 8 12' }],
  ['circle', { cx: '4', cy: '8', r: '2' }],
  ['path', { d: 'm14 6-8.58 8.58' }],
  ['circle', { cx: '4', cy: '16', r: '2' }],
  ['path', { d: 'M10.8 14.8 14 18' }],
  ['path', { d: 'M16 12h-2' }],
  ['path', { d: 'M22 12h-2' }],
];

/**
 * @component @name ScissorsLineDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik01LjQyIDkuNDIgOCAxMiIgLz4NCiAgPGNpcmNsZSBjeD0iNCIgY3k9IjgiIHI9IjIiIC8+DQogIDxwYXRoIGQ9Im0xNCA2LTguNTggOC41OCIgLz4NCiAgPGNpcmNsZSBjeD0iNCIgY3k9IjE2IiByPSIyIiAvPg0KICA8cGF0aCBkPSJNMTAuOCAxNC44IDE0IDE4IiAvPg0KICA8cGF0aCBkPSJNMTYgMTJoLTIiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxMmgtMiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/scissors-line-dashed
 * @see https://lucide.dev/icons/scissors-line-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ScissorsLineDashed = createLucideIcon('scissors-line-dashed', __iconNode);

export default ScissorsLineDashed;
