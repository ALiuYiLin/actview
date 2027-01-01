import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M14.828 14.828 21 21' }],
  ['path', { d: 'M21 16v5h-5' }],
  ['path', { d: 'm21 3-9 9-4-4-6 6' }],
  ['path', { d: 'M21 8V3h-5' }],
];

/**
 * @component @name TrendingUpDown
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNC44MjggMTQuODI4IDIxIDIxIiAvPg0KICA8cGF0aCBkPSJNMjEgMTZ2NWgtNSIgLz4NCiAgPHBhdGggZD0ibTIxIDMtOSA5LTQtNC02IDYiIC8+DQogIDxwYXRoIGQ9Ik0yMSA4VjNoLTUiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/trending-up-down
 * @see https://lucide.dev/icons/trending-up-down - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TrendingUpDown = createLucideIcon('trending-up-down', __iconNode);

export default TrendingUpDown;
