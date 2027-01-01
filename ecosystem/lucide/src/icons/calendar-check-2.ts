import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M 19 3 L 5 3' }],
  ['path', { d: 'M 21 13 L 21 5' }],
  ['path', { d: 'M 21 5 A2 2 0 0 0 19 3' }],
  ['path', { d: 'M 3 19 A2 2 0 0 0 5 21' }],
  ['path', { d: 'M 3 5 L 3 19' }],
  ['path', { d: 'M 5 3 A2 2 0 0 0 3 5' }],
  ['path', { d: 'm16 19 2 2 4-4' }],
  ['path', { d: 'M16 2v3' }],
  ['path', { d: 'M3 9h18' }],
  ['path', { d: 'M5 21 L12.5 21' }],
  ['path', { d: 'M8 2v3' }],
];

/**
 * @component @name CalendarCheck2
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0gMTkgMyBMIDUgMyIgLz4NCiAgPHBhdGggZD0iTSAyMSAxMyBMIDIxIDUiIC8+DQogIDxwYXRoIGQ9Ik0gMjEgNSBBMiAyIDAgMCAwIDE5IDMiIC8+DQogIDxwYXRoIGQ9Ik0gMyAxOSBBMiAyIDAgMCAwIDUgMjEiIC8+DQogIDxwYXRoIGQ9Ik0gMyA1IEwgMyAxOSIgLz4NCiAgPHBhdGggZD0iTSA1IDMgQTIgMiAwIDAgMCAzIDUiIC8+DQogIDxwYXRoIGQ9Im0xNiAxOSAyIDIgNC00IiAvPg0KICA8cGF0aCBkPSJNMTYgMnYzIiAvPg0KICA8cGF0aCBkPSJNMyA5aDE4IiAvPg0KICA8cGF0aCBkPSJNNSAyMSBMMTIuNSAyMSIgLz4NCiAgPHBhdGggZD0iTTggMnYzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/calendar-check-2
 * @see https://lucide.dev/icons/calendar-check-2 - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const CalendarCheck2 = createLucideIcon('calendar-check-2', __iconNode);

export default CalendarCheck2;
