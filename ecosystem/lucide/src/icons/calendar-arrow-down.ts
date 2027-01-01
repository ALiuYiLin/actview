import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm14 17 4 4 4-4' }],
  ['path', { d: 'M16 2v3' }],
  ['path', { d: 'M18 13v8' }],
  ['path', { d: 'M21 10.354V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h7.343' }],
  ['path', { d: 'M3 9h18' }],
  ['path', { d: 'M8 2v3' }],
];

/**
 * @component @name CalendarArrowDown
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xNCAxNyA0IDQgNC00IiAvPg0KICA8cGF0aCBkPSJNMTYgMnYzIiAvPg0KICA8cGF0aCBkPSJNMTggMTN2OCIgLz4NCiAgPHBhdGggZD0iTTIxIDEwLjM1NFY1YTIgMiAwIDAwLTItMkg1YTIgMiAwIDAwLTIgMnYxNGEyIDIgMCAwMDIgMmg3LjM0MyIgLz4NCiAgPHBhdGggZD0iTTMgOWgxOCIgLz4NCiAgPHBhdGggZD0iTTggMnYzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/calendar-arrow-down
 * @see https://lucide.dev/icons/calendar-arrow-down - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const CalendarArrowDown = createLucideIcon('calendar-arrow-down', __iconNode);

export default CalendarArrowDown;
