import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 15v-3' }],
  ['path', { d: 'M14 15v-3' }],
  ['path', { d: 'M18 15v-3' }],
  ['path', { d: 'M2 8V4' }],
  ['path', { d: 'M22 6H2' }],
  ['path', { d: 'M22 8V4' }],
  ['path', { d: 'M6 15v-3' }],
  ['rect', { x: '2', y: '12', width: '20', height: '8', rx: '2' }],
];

/**
 * @component @name RulerDimensionLine
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAxNXYtMyIgLz4NCiAgPHBhdGggZD0iTTE0IDE1di0zIiAvPg0KICA8cGF0aCBkPSJNMTggMTV2LTMiIC8+DQogIDxwYXRoIGQ9Ik0yIDhWNCIgLz4NCiAgPHBhdGggZD0iTTIyIDZIMiIgLz4NCiAgPHBhdGggZD0iTTIyIDhWNCIgLz4NCiAgPHBhdGggZD0iTTYgMTV2LTMiIC8+DQogIDxyZWN0IHg9IjIiIHk9IjEyIiB3aWR0aD0iMjAiIGhlaWdodD0iOCIgcng9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/ruler-dimension-line
 * @see https://lucide.dev/icons/ruler-dimension-line - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const RulerDimensionLine = createLucideIcon('ruler-dimension-line', __iconNode);

export default RulerDimensionLine;
