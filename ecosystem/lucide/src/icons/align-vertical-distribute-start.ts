import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '14', height: '6', x: '5', y: '14', rx: '2' }],
  ['rect', { width: '10', height: '6', x: '7', y: '4', rx: '2' }],
  ['path', { d: 'M2 14h20' }],
  ['path', { d: 'M2 4h20' }],
];

/**
 * @component @name AlignVerticalDistributeStart
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIxNCIgaGVpZ2h0PSI2IiB4PSI1IiB5PSIxNCIgcng9IjIiIC8+DQogIDxyZWN0IHdpZHRoPSIxMCIgaGVpZ2h0PSI2IiB4PSI3IiB5PSI0IiByeD0iMiIgLz4NCiAgPHBhdGggZD0iTTIgMTRoMjAiIC8+DQogIDxwYXRoIGQ9Ik0yIDRoMjAiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/align-vertical-distribute-start
 * @see https://lucide.dev/icons/align-vertical-distribute-start - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const AlignVerticalDistributeStart = createLucideIcon(
  'align-vertical-distribute-start',
  __iconNode,
);

export default AlignVerticalDistributeStart;
