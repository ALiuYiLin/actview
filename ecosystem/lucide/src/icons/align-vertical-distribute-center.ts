import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M22 17h-3' }],
  ['path', { d: 'M22 7h-5' }],
  ['path', { d: 'M5 17H2' }],
  ['path', { d: 'M7 7H2' }],
  ['rect', { x: '5', y: '14', width: '14', height: '6', rx: '2' }],
  ['rect', { x: '7', y: '4', width: '10', height: '6', rx: '2' }],
];

/**
 * @component @name AlignVerticalDistributeCenter
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yMiAxN2gtMyIgLz4NCiAgPHBhdGggZD0iTTIyIDdoLTUiIC8+DQogIDxwYXRoIGQ9Ik01IDE3SDIiIC8+DQogIDxwYXRoIGQ9Ik03IDdIMiIgLz4NCiAgPHJlY3QgeD0iNSIgeT0iMTQiIHdpZHRoPSIxNCIgaGVpZ2h0PSI2IiByeD0iMiIgLz4NCiAgPHJlY3QgeD0iNyIgeT0iNCIgd2lkdGg9IjEwIiBoZWlnaHQ9IjYiIHJ4PSIyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/align-vertical-distribute-center
 * @see https://lucide.dev/icons/align-vertical-distribute-center - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const AlignVerticalDistributeCenter = createLucideIcon(
  'align-vertical-distribute-center',
  __iconNode,
);

export default AlignVerticalDistributeCenter;
