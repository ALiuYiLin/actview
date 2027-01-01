import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M14 15h1' }],
  ['path', { d: 'M14 9h1' }],
  ['path', { d: 'M19 15h2' }],
  ['path', { d: 'M19 9h2' }],
  ['path', { d: 'M3 15h2' }],
  ['path', { d: 'M3 9h2' }],
  ['path', { d: 'M9 15h1' }],
  ['path', { d: 'M9 9h1' }],
  ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2' }],
];

/**
 * @component @name PanelTopBottomDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNCAxNWgxIiAvPg0KICA8cGF0aCBkPSJNMTQgOWgxIiAvPg0KICA8cGF0aCBkPSJNMTkgMTVoMiIgLz4NCiAgPHBhdGggZD0iTTE5IDloMiIgLz4NCiAgPHBhdGggZD0iTTMgMTVoMiIgLz4NCiAgPHBhdGggZD0iTTMgOWgyIiAvPg0KICA8cGF0aCBkPSJNOSAxNWgxIiAvPg0KICA8cGF0aCBkPSJNOSA5aDEiIC8+DQogIDxyZWN0IHg9IjMiIHk9IjMiIHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgcng9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/panel-top-bottom-dashed
 * @see https://lucide.dev/icons/panel-top-bottom-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PanelTopBottomDashed = createLucideIcon('panel-top-bottom-dashed', __iconNode);

export default PanelTopBottomDashed;
