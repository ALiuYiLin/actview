import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '10' }],
  ['path', { d: 'm14.31 8 5.74 9.94' }],
  ['path', { d: 'M9.69 8h11.48' }],
  ['path', { d: 'm7.38 12 5.74-9.94' }],
  ['path', { d: 'M9.69 16 3.95 6.06' }],
  ['path', { d: 'M14.31 16H2.83' }],
  ['path', { d: 'm16.62 12-5.74 9.94' }],
];

/**
 * @component @name Aperture
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIiAvPg0KICA8cGF0aCBkPSJtMTQuMzEgOCA1Ljc0IDkuOTQiIC8+DQogIDxwYXRoIGQ9Ik05LjY5IDhoMTEuNDgiIC8+DQogIDxwYXRoIGQ9Im03LjM4IDEyIDUuNzQtOS45NCIgLz4NCiAgPHBhdGggZD0iTTkuNjkgMTYgMy45NSA2LjA2IiAvPg0KICA8cGF0aCBkPSJNMTQuMzEgMTZIMi44MyIgLz4NCiAgPHBhdGggZD0ibTE2LjYyIDEyLTUuNzQgOS45NCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/aperture
 * @see https://lucide.dev/icons/aperture - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Aperture = createLucideIcon('aperture', __iconNode);

export default Aperture;
