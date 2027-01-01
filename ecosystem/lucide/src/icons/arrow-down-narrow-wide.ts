import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm3 16 4 4 4-4' }],
  ['path', { d: 'M7 20V4' }],
  ['path', { d: 'M11 4h4' }],
  ['path', { d: 'M11 8h7' }],
  ['path', { d: 'M11 12h10' }],
];

/**
 * @component @name ArrowDownNarrowWide
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0zIDE2IDQgNCA0LTQiIC8+DQogIDxwYXRoIGQ9Ik03IDIwVjQiIC8+DQogIDxwYXRoIGQ9Ik0xMSA0aDQiIC8+DQogIDxwYXRoIGQ9Ik0xMSA4aDciIC8+DQogIDxwYXRoIGQ9Ik0xMSAxMmgxMCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/arrow-down-narrow-wide
 * @see https://lucide.dev/icons/arrow-down-narrow-wide - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ArrowDownNarrowWide = createLucideIcon('arrow-down-narrow-wide', __iconNode);

export default ArrowDownNarrowWide;
