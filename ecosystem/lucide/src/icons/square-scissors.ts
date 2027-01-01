import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm17 17-2.18-2.18' }],
  ['path', { d: 'M9.56 14.44 17 7' }],
  ['path', { d: 'M9.56 9.56 12 12' }],
  ['circle', { cx: '8.5', cy: '15.5', r: '1.5' }],
  ['circle', { cx: '8.5', cy: '8.5', r: '1.5' }],
  ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2' }],
];

/**
 * @component @name SquareScissors
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xNyAxNy0yLjE4LTIuMTgiIC8+DQogIDxwYXRoIGQ9Ik05LjU2IDE0LjQ0IDE3IDciIC8+DQogIDxwYXRoIGQ9Ik05LjU2IDkuNTYgMTIgMTIiIC8+DQogIDxjaXJjbGUgY3g9IjguNSIgY3k9IjE1LjUiIHI9IjEuNSIgLz4NCiAgPGNpcmNsZSBjeD0iOC41IiBjeT0iOC41IiByPSIxLjUiIC8+DQogIDxyZWN0IHg9IjMiIHk9IjMiIHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgcng9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/square-scissors
 * @see https://lucide.dev/icons/square-scissors - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SquareScissors = createLucideIcon('square-scissors', __iconNode);

export default SquareScissors;
