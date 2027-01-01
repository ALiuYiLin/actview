import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M13.414 13.414a2 2 0 1 1-2.828-2.828' }],
  ['path', { d: 'M16.247 7.761a6 6 0 0 1 1.744 4.572' }],
  ['path', { d: 'M19.075 4.933a10 10 0 0 1 2.234 10.72' }],
  ['path', { d: 'm2 2 20 20' }],
  ['path', { d: 'M4.925 19.067a10 10 0 0 1 0-14.134' }],
  ['path', { d: 'M7.753 16.239a6 6 0 0 1 0-8.478' }],
];

/**
 * @component @name RadioOff
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMy40MTQgMTMuNDE0YTIgMiAwIDEgMS0yLjgyOC0yLjgyOCIgLz4NCiAgPHBhdGggZD0iTTE2LjI0NyA3Ljc2MWE2IDYgMCAwIDEgMS43NDQgNC41NzIiIC8+DQogIDxwYXRoIGQ9Ik0xOS4wNzUgNC45MzNhMTAgMTAgMCAwIDEgMi4yMzQgMTAuNzIiIC8+DQogIDxwYXRoIGQ9Im0yIDIgMjAgMjAiIC8+DQogIDxwYXRoIGQ9Ik00LjkyNSAxOS4wNjdhMTAgMTAgMCAwIDEgMC0xNC4xMzQiIC8+DQogIDxwYXRoIGQ9Ik03Ljc1MyAxNi4yMzlhNiA2IDAgMCAxIDAtOC40NzgiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/radio-off
 * @see https://lucide.dev/icons/radio-off - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const RadioOff = createLucideIcon('radio-off', __iconNode);

export default RadioOff;
