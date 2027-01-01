import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 6.6 8.6 8' }],
  ['path', { d: 'M12 18v4' }],
  ['path', { d: 'M15 7.5 9.5 13' }],
  ['path', { d: 'M7 22h10' }],
  ['circle', { cx: '12', cy: '10', r: '8' }],
];

/**
 * @component @name MirrorRound
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCA2LjYgOC42IDgiIC8+DQogIDxwYXRoIGQ9Ik0xMiAxOHY0IiAvPg0KICA8cGF0aCBkPSJNMTUgNy41IDkuNSAxMyIgLz4NCiAgPHBhdGggZD0iTTcgMjJoMTAiIC8+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTAiIHI9IjgiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/mirror-round
 * @see https://lucide.dev/icons/mirror-round - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const MirrorRound = createLucideIcon('mirror-round', __iconNode);

export default MirrorRound;
