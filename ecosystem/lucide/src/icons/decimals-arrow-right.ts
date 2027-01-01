import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 18h10' }],
  ['path', { d: 'm17 21 3-3-3-3' }],
  ['path', { d: 'M3 11h.01' }],
  ['rect', { x: '15', y: '3', width: '5', height: '8', rx: '2.5' }],
  ['rect', { x: '6', y: '3', width: '5', height: '8', rx: '2.5' }],
];

/**
 * @component @name DecimalsArrowRight
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAxOGgxMCIgLz4NCiAgPHBhdGggZD0ibTE3IDIxIDMtMy0zLTMiIC8+DQogIDxwYXRoIGQ9Ik0zIDExaC4wMSIgLz4NCiAgPHJlY3QgeD0iMTUiIHk9IjMiIHdpZHRoPSI1IiBoZWlnaHQ9IjgiIHJ4PSIyLjUiIC8+DQogIDxyZWN0IHg9IjYiIHk9IjMiIHdpZHRoPSI1IiBoZWlnaHQ9IjgiIHJ4PSIyLjUiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/decimals-arrow-right
 * @see https://lucide.dev/icons/decimals-arrow-right - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const DecimalsArrowRight = createLucideIcon('decimals-arrow-right', __iconNode);

export default DecimalsArrowRight;
