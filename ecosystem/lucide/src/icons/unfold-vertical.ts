import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 22v-6' }],
  ['path', { d: 'M12 8V2' }],
  ['path', { d: 'M4 12H2' }],
  ['path', { d: 'M10 12H8' }],
  ['path', { d: 'M16 12h-2' }],
  ['path', { d: 'M22 12h-2' }],
  ['path', { d: 'm15 19-3 3-3-3' }],
  ['path', { d: 'm15 5-3-3-3 3' }],
];

/**
 * @component @name UnfoldVertical
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAyMnYtNiIgLz4NCiAgPHBhdGggZD0iTTEyIDhWMiIgLz4NCiAgPHBhdGggZD0iTTQgMTJIMiIgLz4NCiAgPHBhdGggZD0iTTEwIDEySDgiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxMmgtMiIgLz4NCiAgPHBhdGggZD0iTTIyIDEyaC0yIiAvPg0KICA8cGF0aCBkPSJtMTUgMTktMyAzLTMtMyIgLz4NCiAgPHBhdGggZD0ibTE1IDUtMy0zLTMgMyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/unfold-vertical
 * @see https://lucide.dev/icons/unfold-vertical - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const UnfoldVertical = createLucideIcon('unfold-vertical', __iconNode);

export default UnfoldVertical;
