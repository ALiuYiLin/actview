import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm15 15 6 6m-6-6v4.8m0-4.8h4.8' }],
  ['path', { d: 'M9 19.8V15m0 0H4.2M9 15l-6 6' }],
  ['path', { d: 'M15 4.2V9m0 0h4.8M15 9l6-6' }],
  ['path', { d: 'M9 4.2V9m0 0H4.2M9 9 3 3' }],
];

/**
 * @component @name Shrink
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xNSAxNSA2IDZtLTYtNnY0LjhtMC00LjhoNC44IiAvPg0KICA8cGF0aCBkPSJNOSAxOS44VjE1bTAgMEg0LjJNOSAxNWwtNiA2IiAvPg0KICA8cGF0aCBkPSJNMTUgNC4yVjltMCAwaDQuOE0xNSA5bDYtNiIgLz4NCiAgPHBhdGggZD0iTTkgNC4yVjltMCAwSDQuMk05IDkgMyAzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/shrink
 * @see https://lucide.dev/icons/shrink - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Shrink = createLucideIcon('shrink', __iconNode);

export default Shrink;
