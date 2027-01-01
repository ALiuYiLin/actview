import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M2 10s3-3 3-8' }],
  ['path', { d: 'M22 10s-3-3-3-8' }],
  ['path', { d: 'M10 2c0 4.4-3.6 8-8 8' }],
  ['path', { d: 'M14 2c0 4.4 3.6 8 8 8' }],
  ['path', { d: 'M2 10s2 2 2 5' }],
  ['path', { d: 'M22 10s-2 2-2 5' }],
  ['path', { d: 'M8 15h8' }],
  ['path', { d: 'M2 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1' }],
  ['path', { d: 'M14 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1' }],
];

/**
 * @component @name Theater
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yIDEwczMtMyAzLTgiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxMHMtMy0zLTMtOCIgLz4NCiAgPHBhdGggZD0iTTEwIDJjMCA0LjQtMy42IDgtOCA4IiAvPg0KICA8cGF0aCBkPSJNMTQgMmMwIDQuNCAzLjYgOCA4IDgiIC8+DQogIDxwYXRoIGQ9Ik0yIDEwczIgMiAyIDUiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxMHMtMiAyLTIgNSIgLz4NCiAgPHBhdGggZD0iTTggMTVoOCIgLz4NCiAgPHBhdGggZD0iTTIgMjJ2LTFhMiAyIDAgMCAxIDItMmg0YTIgMiAwIDAgMSAyIDJ2MSIgLz4NCiAgPHBhdGggZD0iTTE0IDIydi0xYTIgMiAwIDAgMSAyLTJoNGEyIDIgMCAwIDEgMiAydjEiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/theater
 * @see https://lucide.dev/icons/theater - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Theater = createLucideIcon('theater', __iconNode);

export default Theater;
