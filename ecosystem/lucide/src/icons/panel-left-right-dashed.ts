import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M15 10V9' }],
  ['path', { d: 'M15 15v-1' }],
  ['path', { d: 'M15 21v-2' }],
  ['path', { d: 'M15 5V3' }],
  ['path', { d: 'M9 10V9' }],
  ['path', { d: 'M9 15v-1' }],
  ['path', { d: 'M9 21v-2' }],
  ['path', { d: 'M9 5V3' }],
  ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2' }],
];

/**
 * @component @name PanelLeftRightDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNSAxMFY5IiAvPg0KICA8cGF0aCBkPSJNMTUgMTV2LTEiIC8+DQogIDxwYXRoIGQ9Ik0xNSAyMXYtMiIgLz4NCiAgPHBhdGggZD0iTTE1IDVWMyIgLz4NCiAgPHBhdGggZD0iTTkgMTBWOSIgLz4NCiAgPHBhdGggZD0iTTkgMTV2LTEiIC8+DQogIDxwYXRoIGQ9Ik05IDIxdi0yIiAvPg0KICA8cGF0aCBkPSJNOSA1VjMiIC8+DQogIDxyZWN0IHg9IjMiIHk9IjMiIHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgcng9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/panel-left-right-dashed
 * @see https://lucide.dev/icons/panel-left-right-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PanelLeftRightDashed = createLucideIcon('panel-left-right-dashed', __iconNode);

export default PanelLeftRightDashed;
