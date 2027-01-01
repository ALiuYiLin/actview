import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '5', r: '1' }],
  ['circle', { cx: '19', cy: '5', r: '1' }],
  ['circle', { cx: '5', cy: '5', r: '1' }],
  ['circle', { cx: '12', cy: '12', r: '1' }],
  ['circle', { cx: '19', cy: '12', r: '1' }],
  ['circle', { cx: '5', cy: '12', r: '1' }],
  ['circle', { cx: '12', cy: '19', r: '1' }],
  ['circle', { cx: '19', cy: '19', r: '1' }],
  ['circle', { cx: '5', cy: '19', r: '1' }],
];

/**
 * @component @name Grip
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iNSIgcj0iMSIgLz4NCiAgPGNpcmNsZSBjeD0iMTkiIGN5PSI1IiByPSIxIiAvPg0KICA8Y2lyY2xlIGN4PSI1IiBjeT0iNSIgcj0iMSIgLz4NCiAgPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMSIgLz4NCiAgPGNpcmNsZSBjeD0iMTkiIGN5PSIxMiIgcj0iMSIgLz4NCiAgPGNpcmNsZSBjeD0iNSIgY3k9IjEyIiByPSIxIiAvPg0KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjE5IiByPSIxIiAvPg0KICA8Y2lyY2xlIGN4PSIxOSIgY3k9IjE5IiByPSIxIiAvPg0KICA8Y2lyY2xlIGN4PSI1IiBjeT0iMTkiIHI9IjEiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/grip
 * @see https://lucide.dev/icons/grip - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Grip = createLucideIcon('grip', __iconNode);

export default Grip;
