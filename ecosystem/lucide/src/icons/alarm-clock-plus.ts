import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '13', r: '8' }],
  ['path', { d: 'M5 3 2 6' }],
  ['path', { d: 'm22 6-3-3' }],
  ['path', { d: 'M6.38 18.7 4 21' }],
  ['path', { d: 'M17.64 18.67 20 21' }],
  ['path', { d: 'M12 10v6' }],
  ['path', { d: 'M9 13h6' }],
];

/**
 * @component @name AlarmClockPlus
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTMiIHI9IjgiIC8+DQogIDxwYXRoIGQ9Ik01IDMgMiA2IiAvPg0KICA8cGF0aCBkPSJtMjIgNi0zLTMiIC8+DQogIDxwYXRoIGQ9Ik02LjM4IDE4LjcgNCAyMSIgLz4NCiAgPHBhdGggZD0iTTE3LjY0IDE4LjY3IDIwIDIxIiAvPg0KICA8cGF0aCBkPSJNMTIgMTB2NiIgLz4NCiAgPHBhdGggZD0iTTkgMTNoNiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/alarm-clock-plus
 * @see https://lucide.dev/icons/alarm-clock-plus - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const AlarmClockPlus = createLucideIcon('alarm-clock-plus', __iconNode);

export default AlarmClockPlus;
