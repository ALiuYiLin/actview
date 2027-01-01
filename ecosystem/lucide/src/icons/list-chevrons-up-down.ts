import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M3 5h8' }],
  ['path', { d: 'M3 12h8' }],
  ['path', { d: 'M3 19h8' }],
  ['path', { d: 'm15 8 3-3 3 3' }],
  ['path', { d: 'm15 16 3 3 3-3' }],
];

/**
 * @component @name ListChevronsUpDown
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0zIDVoOCIgLz4NCiAgPHBhdGggZD0iTTMgMTJoOCIgLz4NCiAgPHBhdGggZD0iTTMgMTloOCIgLz4NCiAgPHBhdGggZD0ibTE1IDggMy0zIDMgMyIgLz4NCiAgPHBhdGggZD0ibTE1IDE2IDMgMyAzLTMiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/list-chevrons-up-down
 * @see https://lucide.dev/icons/list-chevrons-up-down - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ListChevronsUpDown = createLucideIcon('list-chevrons-up-down', __iconNode);

export default ListChevronsUpDown;
