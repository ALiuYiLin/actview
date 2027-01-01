import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M6.87 6.87a8 8 0 1 0 11.26 11.26' }],
  ['path', { d: 'M19.9 14.25a8 8 0 0 0-9.15-9.15' }],
  ['path', { d: 'm22 6-3-3' }],
  ['path', { d: 'M6.26 18.67 4 21' }],
  ['path', { d: 'm2 2 20 20' }],
  ['path', { d: 'M4 4 2 6' }],
];

/**
 * @component @name AlarmClockOff
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik02Ljg3IDYuODdhOCA4IDAgMSAwIDExLjI2IDExLjI2IiAvPg0KICA8cGF0aCBkPSJNMTkuOSAxNC4yNWE4IDggMCAwIDAtOS4xNS05LjE1IiAvPg0KICA8cGF0aCBkPSJtMjIgNi0zLTMiIC8+DQogIDxwYXRoIGQ9Ik02LjI2IDE4LjY3IDQgMjEiIC8+DQogIDxwYXRoIGQ9Im0yIDIgMjAgMjAiIC8+DQogIDxwYXRoIGQ9Ik00IDQgMiA2IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/alarm-clock-off
 * @see https://lucide.dev/icons/alarm-clock-off - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const AlarmClockOff = createLucideIcon('alarm-clock-off', __iconNode);

export default AlarmClockOff;
