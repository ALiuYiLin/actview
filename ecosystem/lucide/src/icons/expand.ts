import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm15 15 6 6' }],
  ['path', { d: 'm15 9 6-6' }],
  ['path', { d: 'M21 16v5h-5' }],
  ['path', { d: 'M21 8V3h-5' }],
  ['path', { d: 'M3 16v5h5' }],
  ['path', { d: 'm3 21 6-6' }],
  ['path', { d: 'M3 8V3h5' }],
  ['path', { d: 'M9 9 3 3' }],
];

/**
 * @component @name Expand
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xNSAxNSA2IDYiIC8+DQogIDxwYXRoIGQ9Im0xNSA5IDYtNiIgLz4NCiAgPHBhdGggZD0iTTIxIDE2djVoLTUiIC8+DQogIDxwYXRoIGQ9Ik0yMSA4VjNoLTUiIC8+DQogIDxwYXRoIGQ9Ik0zIDE2djVoNSIgLz4NCiAgPHBhdGggZD0ibTMgMjEgNi02IiAvPg0KICA8cGF0aCBkPSJNMyA4VjNoNSIgLz4NCiAgPHBhdGggZD0iTTkgOSAzIDMiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/expand
 * @see https://lucide.dev/icons/expand - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Expand = createLucideIcon('expand', __iconNode);

export default Expand;
