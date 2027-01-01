import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M9 2v6' }],
  ['path', { d: 'M15 2v6' }],
  ['path', { d: 'M12 17v5' }],
  ['path', { d: 'M5 8h14' }],
  ['path', { d: 'M6 11V8h12v3a6 6 0 1 1-12 0Z' }],
];

/**
 * @component @name Plug2
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik05IDJ2NiIgLz4NCiAgPHBhdGggZD0iTTE1IDJ2NiIgLz4NCiAgPHBhdGggZD0iTTEyIDE3djUiIC8+DQogIDxwYXRoIGQ9Ik01IDhoMTQiIC8+DQogIDxwYXRoIGQ9Ik02IDExVjhoMTJ2M2E2IDYgMCAxIDEtMTIgMFoiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/plug-2
 * @see https://lucide.dev/icons/plug-2 - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Plug2 = createLucideIcon('plug-2', __iconNode);

export default Plug2;
