import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '6', height: '14', x: '4', y: '5', rx: '2' }],
  ['rect', { width: '6', height: '10', x: '14', y: '7', rx: '2' }],
  ['path', { d: 'M17 22v-5' }],
  ['path', { d: 'M17 7V2' }],
  ['path', { d: 'M7 22v-3' }],
  ['path', { d: 'M7 5V2' }],
];

/**
 * @component @name AlignHorizontalDistributeCenter
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSI2IiBoZWlnaHQ9IjE0IiB4PSI0IiB5PSI1IiByeD0iMiIgLz4NCiAgPHJlY3Qgd2lkdGg9IjYiIGhlaWdodD0iMTAiIHg9IjE0IiB5PSI3IiByeD0iMiIgLz4NCiAgPHBhdGggZD0iTTE3IDIydi01IiAvPg0KICA8cGF0aCBkPSJNMTcgN1YyIiAvPg0KICA8cGF0aCBkPSJNNyAyMnYtMyIgLz4NCiAgPHBhdGggZD0iTTcgNVYyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/align-horizontal-distribute-center
 * @see https://lucide.dev/icons/align-horizontal-distribute-center - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const AlignHorizontalDistributeCenter = createLucideIcon(
  'align-horizontal-distribute-center',
  __iconNode,
);

export default AlignHorizontalDistributeCenter;
