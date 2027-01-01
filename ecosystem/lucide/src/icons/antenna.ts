import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M2 12 7 2' }],
  ['path', { d: 'm7 12 5-10' }],
  ['path', { d: 'm12 12 5-10' }],
  ['path', { d: 'm17 12 5-10' }],
  ['path', { d: 'M4.5 7h15' }],
  ['path', { d: 'M12 16v6' }],
];

/**
 * @component @name Antenna
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yIDEyIDcgMiIgLz4NCiAgPHBhdGggZD0ibTcgMTIgNS0xMCIgLz4NCiAgPHBhdGggZD0ibTEyIDEyIDUtMTAiIC8+DQogIDxwYXRoIGQ9Im0xNyAxMiA1LTEwIiAvPg0KICA8cGF0aCBkPSJNNC41IDdoMTUiIC8+DQogIDxwYXRoIGQ9Ik0xMiAxNnY2IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/antenna
 * @see https://lucide.dev/icons/antenna - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Antenna = createLucideIcon('antenna', __iconNode);

export default Antenna;
