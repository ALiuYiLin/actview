import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
  ['path', { d: 'M15 14v1' }],
  ['path', { d: 'M15 19v2' }],
  ['path', { d: 'M15 3v2' }],
  ['path', { d: 'M15 9v1' }],
];

/**
 * @component @name PanelRightDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiIC8+DQogIDxwYXRoIGQ9Ik0xNSAxNHYxIiAvPg0KICA8cGF0aCBkPSJNMTUgMTl2MiIgLz4NCiAgPHBhdGggZD0iTTE1IDN2MiIgLz4NCiAgPHBhdGggZD0iTTE1IDl2MSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/panel-right-dashed
 * @see https://lucide.dev/icons/panel-right-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PanelRightDashed = createLucideIcon('panel-right-dashed', __iconNode);

export default PanelRightDashed;
