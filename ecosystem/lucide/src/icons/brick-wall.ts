import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
  ['path', { d: 'M12 9v6' }],
  ['path', { d: 'M16 15v6' }],
  ['path', { d: 'M16 3v6' }],
  ['path', { d: 'M3 15h18' }],
  ['path', { d: 'M3 9h18' }],
  ['path', { d: 'M8 15v6' }],
  ['path', { d: 'M8 3v6' }],
];

/**
 * @component @name BrickWall
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiIC8+DQogIDxwYXRoIGQ9Ik0xMiA5djYiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxNXY2IiAvPg0KICA8cGF0aCBkPSJNMTYgM3Y2IiAvPg0KICA8cGF0aCBkPSJNMyAxNWgxOCIgLz4NCiAgPHBhdGggZD0iTTMgOWgxOCIgLz4NCiAgPHBhdGggZD0iTTggMTV2NiIgLz4NCiAgPHBhdGggZD0iTTggM3Y2IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/brick-wall
 * @see https://lucide.dev/icons/brick-wall - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BrickWall = createLucideIcon('brick-wall', __iconNode);

export default BrickWall;
