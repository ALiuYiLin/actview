import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20' }],
  ['path', { d: 'M16 18h-5' }],
  ['path', { d: 'M18 5a1 1 0 0 0-1 1v5.573' }],
  ['path', { d: 'M3 4h8.129a1 1 0 0 1 .99.863L13 11.246' }],
  ['path', { d: 'M4 11V4' }],
  ['path', { d: 'M7 15h.01' }],
  ['path', { d: 'M8 10.1V4' }],
  ['circle', { cx: '18', cy: '18', r: '2' }],
  ['circle', { cx: '7', cy: '15', r: '5' }],
];

/**
 * @component @name Tractor
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xMCAxMSAxMSAuOWExIDEgMCAwIDEgLjggMS4xbC0uNjY1IDQuMTU4YTEgMSAwIDAgMS0uOTg4Ljg0MkgyMCIgLz4NCiAgPHBhdGggZD0iTTE2IDE4aC01IiAvPg0KICA8cGF0aCBkPSJNMTggNWExIDEgMCAwIDAtMSAxdjUuNTczIiAvPg0KICA8cGF0aCBkPSJNMyA0aDguMTI5YTEgMSAwIDAgMSAuOTkuODYzTDEzIDExLjI0NiIgLz4NCiAgPHBhdGggZD0iTTQgMTFWNCIgLz4NCiAgPHBhdGggZD0iTTcgMTVoLjAxIiAvPg0KICA8cGF0aCBkPSJNOCAxMC4xVjQiIC8+DQogIDxjaXJjbGUgY3g9IjE4IiBjeT0iMTgiIHI9IjIiIC8+DQogIDxjaXJjbGUgY3g9IjciIGN5PSIxNSIgcj0iNSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/tractor
 * @see https://lucide.dev/icons/tractor - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Tractor = createLucideIcon('tractor', __iconNode);

export default Tractor;
