import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 3v11' }],
  ['path', { d: 'M10 9H7a1 1 0 0 1 0-6h8' }],
  ['path', { d: 'M14 3v11' }],
  ['path', { d: 'm18 14 4 4H2' }],
  ['path', { d: 'm22 18-4 4' }],
];

/**
 * @component @name PilcrowRight
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAzdjExIiAvPg0KICA8cGF0aCBkPSJNMTAgOUg3YTEgMSAwIDAgMSAwLTZoOCIgLz4NCiAgPHBhdGggZD0iTTE0IDN2MTEiIC8+DQogIDxwYXRoIGQ9Im0xOCAxNCA0IDRIMiIgLz4NCiAgPHBhdGggZD0ibTIyIDE4LTQgNCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/pilcrow-right
 * @see https://lucide.dev/icons/pilcrow-right - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PilcrowRight = createLucideIcon('pilcrow-right', __iconNode);

export default PilcrowRight;
