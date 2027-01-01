import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 8h4' }],
  ['path', { d: 'M12 21v-9' }],
  ['path', { d: 'M12 8V3' }],
  ['path', { d: 'M17 16h4' }],
  ['path', { d: 'M19 12V3' }],
  ['path', { d: 'M19 21v-5' }],
  ['path', { d: 'M3 14h4' }],
  ['path', { d: 'M5 10V3' }],
  ['path', { d: 'M5 21v-7' }],
];

/**
 * @component @name SlidersVertical
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCA4aDQiIC8+DQogIDxwYXRoIGQ9Ik0xMiAyMXYtOSIgLz4NCiAgPHBhdGggZD0iTTEyIDhWMyIgLz4NCiAgPHBhdGggZD0iTTE3IDE2aDQiIC8+DQogIDxwYXRoIGQ9Ik0xOSAxMlYzIiAvPg0KICA8cGF0aCBkPSJNMTkgMjF2LTUiIC8+DQogIDxwYXRoIGQ9Ik0zIDE0aDQiIC8+DQogIDxwYXRoIGQ9Ik01IDEwVjMiIC8+DQogIDxwYXRoIGQ9Ik01IDIxdi03IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/sliders-vertical
 * @see https://lucide.dev/icons/sliders-vertical - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SlidersVertical = createLucideIcon('sliders-vertical', __iconNode);

export default SlidersVertical;
