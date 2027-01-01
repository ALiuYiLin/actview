import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 12h4' }],
  ['path', { d: 'M10 17h4' }],
  ['path', { d: 'M10 7h4' }],
  ['path', { d: 'M18 12h2' }],
  ['path', { d: 'M18 18h2' }],
  ['path', { d: 'M18 6h2' }],
  ['path', { d: 'M4 12h2' }],
  ['path', { d: 'M4 18h2' }],
  ['path', { d: 'M4 6h2' }],
  ['rect', { x: '6', y: '2', width: '12', height: '20', rx: '2' }],
];

/**
 * @component @name Microchip
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAxMmg0IiAvPg0KICA8cGF0aCBkPSJNMTAgMTdoNCIgLz4NCiAgPHBhdGggZD0iTTEwIDdoNCIgLz4NCiAgPHBhdGggZD0iTTE4IDEyaDIiIC8+DQogIDxwYXRoIGQ9Ik0xOCAxOGgyIiAvPg0KICA8cGF0aCBkPSJNMTggNmgyIiAvPg0KICA8cGF0aCBkPSJNNCAxMmgyIiAvPg0KICA8cGF0aCBkPSJNNCAxOGgyIiAvPg0KICA8cGF0aCBkPSJNNCA2aDIiIC8+DQogIDxyZWN0IHg9IjYiIHk9IjIiIHdpZHRoPSIxMiIgaGVpZ2h0PSIyMCIgcng9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/microchip
 * @see https://lucide.dev/icons/microchip - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Microchip = createLucideIcon('microchip', __iconNode);

export default Microchip;
