import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M5 3v16h16' }],
  ['path', { d: 'm5 19 6-6' }],
  ['path', { d: 'm2 6 3-3 3 3' }],
  ['path', { d: 'm18 16 3 3-3 3' }],
];

/**
 * @component @name Move3d
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik01IDN2MTZoMTYiIC8+DQogIDxwYXRoIGQ9Im01IDE5IDYtNiIgLz4NCiAgPHBhdGggZD0ibTIgNiAzLTMgMyAzIiAvPg0KICA8cGF0aCBkPSJtMTggMTYgMyAzLTMgMyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/move-3d
 * @see https://lucide.dev/icons/move-3d - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Move3d = createLucideIcon('move-3d', __iconNode);

export default Move3d;
