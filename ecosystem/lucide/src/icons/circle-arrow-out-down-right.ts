import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 22a10 10 0 1 1 10-10' }],
  ['path', { d: 'M22 22 12 12' }],
  ['path', { d: 'M22 16v6h-6' }],
];

/**
 * @component @name CircleArrowOutDownRight
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAyMmExMCAxMCAwIDEgMSAxMC0xMCIgLz4NCiAgPHBhdGggZD0iTTIyIDIyIDEyIDEyIiAvPg0KICA8cGF0aCBkPSJNMjIgMTZ2NmgtNiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/circle-arrow-out-down-right
 * @see https://lucide.dev/icons/circle-arrow-out-down-right - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const CircleArrowOutDownRight = createLucideIcon('circle-arrow-out-down-right', __iconNode);

export default CircleArrowOutDownRight;
