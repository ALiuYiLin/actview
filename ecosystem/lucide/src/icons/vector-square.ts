import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M19.5 7a24 24 0 0 1 0 10' }],
  ['path', { d: 'M4.5 7a24 24 0 0 0 0 10' }],
  ['path', { d: 'M7 19.5a24 24 0 0 0 10 0' }],
  ['path', { d: 'M7 4.5a24 24 0 0 1 10 0' }],
  ['rect', { x: '17', y: '17', width: '5', height: '5', rx: '1' }],
  ['rect', { x: '17', y: '2', width: '5', height: '5', rx: '1' }],
  ['rect', { x: '2', y: '17', width: '5', height: '5', rx: '1' }],
  ['rect', { x: '2', y: '2', width: '5', height: '5', rx: '1' }],
];

/**
 * @component @name VectorSquare
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xOS41IDdhMjQgMjQgMCAwIDEgMCAxMCIgLz4NCiAgPHBhdGggZD0iTTQuNSA3YTI0IDI0IDAgMCAwIDAgMTAiIC8+DQogIDxwYXRoIGQ9Ik03IDE5LjVhMjQgMjQgMCAwIDAgMTAgMCIgLz4NCiAgPHBhdGggZD0iTTcgNC41YTI0IDI0IDAgMCAxIDEwIDAiIC8+DQogIDxyZWN0IHg9IjE3IiB5PSIxNyIgd2lkdGg9IjUiIGhlaWdodD0iNSIgcng9IjEiIC8+DQogIDxyZWN0IHg9IjE3IiB5PSIyIiB3aWR0aD0iNSIgaGVpZ2h0PSI1IiByeD0iMSIgLz4NCiAgPHJlY3QgeD0iMiIgeT0iMTciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiIHJ4PSIxIiAvPg0KICA8cmVjdCB4PSIyIiB5PSIyIiB3aWR0aD0iNSIgaGVpZ2h0PSI1IiByeD0iMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/vector-square
 * @see https://lucide.dev/icons/vector-square - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const VectorSquare = createLucideIcon('vector-square', __iconNode);

export default VectorSquare;
