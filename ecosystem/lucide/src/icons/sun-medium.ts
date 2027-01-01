import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '4' }],
  ['path', { d: 'M12 3v1' }],
  ['path', { d: 'M12 20v1' }],
  ['path', { d: 'M3 12h1' }],
  ['path', { d: 'M20 12h1' }],
  ['path', { d: 'm18.364 5.636-.707.707' }],
  ['path', { d: 'm6.343 17.657-.707.707' }],
  ['path', { d: 'm5.636 5.636.707.707' }],
  ['path', { d: 'm17.657 17.657.707.707' }],
];

/**
 * @component @name SunMedium
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiIC8+DQogIDxwYXRoIGQ9Ik0xMiAzdjEiIC8+DQogIDxwYXRoIGQ9Ik0xMiAyMHYxIiAvPg0KICA8cGF0aCBkPSJNMyAxMmgxIiAvPg0KICA8cGF0aCBkPSJNMjAgMTJoMSIgLz4NCiAgPHBhdGggZD0ibTE4LjM2NCA1LjYzNi0uNzA3LjcwNyIgLz4NCiAgPHBhdGggZD0ibTYuMzQzIDE3LjY1Ny0uNzA3LjcwNyIgLz4NCiAgPHBhdGggZD0ibTUuNjM2IDUuNjM2LjcwNy43MDciIC8+DQogIDxwYXRoIGQ9Im0xNy42NTcgMTcuNjU3LjcwNy43MDciIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/sun-medium
 * @see https://lucide.dev/icons/sun-medium - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SunMedium = createLucideIcon('sun-medium', __iconNode);

export default SunMedium;
