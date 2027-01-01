import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M13.5 10.5 15 9' }],
  ['path', { d: 'M4 4v15a1 1 0 0 0 1 1h15' }],
  ['path', { d: 'M4.293 19.707 6 18' }],
  ['path', { d: 'm9 15 1.5-1.5' }],
];

/**
 * @component @name Axis3d
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMy41IDEwLjUgMTUgOSIgLz4NCiAgPHBhdGggZD0iTTQgNHYxNWExIDEgMCAwIDAgMSAxaDE1IiAvPg0KICA8cGF0aCBkPSJNNC4yOTMgMTkuNzA3IDYgMTgiIC8+DQogIDxwYXRoIGQ9Im05IDE1IDEuNS0xLjUiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/axis-3d
 * @see https://lucide.dev/icons/axis-3d - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Axis3d = createLucideIcon('axis-3d', __iconNode);

export default Axis3d;
