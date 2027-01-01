import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
  ['path', { d: 'M14 9h1' }],
  ['path', { d: 'M19 9h2' }],
  ['path', { d: 'M3 9h2' }],
  ['path', { d: 'M9 9h1' }],
];

/**
 * @component @name PanelTopDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiIC8+DQogIDxwYXRoIGQ9Ik0xNCA5aDEiIC8+DQogIDxwYXRoIGQ9Ik0xOSA5aDIiIC8+DQogIDxwYXRoIGQ9Ik0zIDloMiIgLz4NCiAgPHBhdGggZD0iTTkgOWgxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/panel-top-dashed
 * @see https://lucide.dev/icons/panel-top-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PanelTopDashed = createLucideIcon('panel-top-dashed', __iconNode);

export default PanelTopDashed;
