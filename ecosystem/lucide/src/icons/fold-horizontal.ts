import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M2 12h6' }],
  ['path', { d: 'M22 12h-6' }],
  ['path', { d: 'M12 2v2' }],
  ['path', { d: 'M12 8v2' }],
  ['path', { d: 'M12 14v2' }],
  ['path', { d: 'M12 20v2' }],
  ['path', { d: 'm19 9-3 3 3 3' }],
  ['path', { d: 'm5 15 3-3-3-3' }],
];

/**
 * @component @name FoldHorizontal
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yIDEyaDYiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxMmgtNiIgLz4NCiAgPHBhdGggZD0iTTEyIDJ2MiIgLz4NCiAgPHBhdGggZD0iTTEyIDh2MiIgLz4NCiAgPHBhdGggZD0iTTEyIDE0djIiIC8+DQogIDxwYXRoIGQ9Ik0xMiAyMHYyIiAvPg0KICA8cGF0aCBkPSJtMTkgOS0zIDMgMyAzIiAvPg0KICA8cGF0aCBkPSJtNSAxNSAzLTMtMy0zIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/fold-horizontal
 * @see https://lucide.dev/icons/fold-horizontal - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const FoldHorizontal = createLucideIcon('fold-horizontal', __iconNode);

export default FoldHorizontal;
