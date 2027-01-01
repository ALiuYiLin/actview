import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M14 3h2' }],
  ['path', { d: 'M16 19h-2' }],
  ['path', { d: 'M2 12v-2' }],
  ['path', { d: 'M2 16v5.286a.71.71 0 0 0 1.212.502l1.149-1.149' }],
  ['path', { d: 'M20 19a2 2 0 0 0 2-2v-1' }],
  ['path', { d: 'M22 10v2' }],
  ['path', { d: 'M22 6V5a2 2 0 0 0-2-2' }],
  ['path', { d: 'M4 3a2 2 0 0 0-2 2v1' }],
  ['path', { d: 'M8 19h2' }],
  ['path', { d: 'M8 3h2' }],
];

/**
 * @component @name MessageSquareDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNCAzaDIiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxOWgtMiIgLz4NCiAgPHBhdGggZD0iTTIgMTJ2LTIiIC8+DQogIDxwYXRoIGQ9Ik0yIDE2djUuMjg2YS43MS43MSAwIDAgMCAxLjIxMi41MDJsMS4xNDktMS4xNDkiIC8+DQogIDxwYXRoIGQ9Ik0yMCAxOWEyIDIgMCAwIDAgMi0ydi0xIiAvPg0KICA8cGF0aCBkPSJNMjIgMTB2MiIgLz4NCiAgPHBhdGggZD0iTTIyIDZWNWEyIDIgMCAwIDAtMi0yIiAvPg0KICA8cGF0aCBkPSJNNCAzYTIgMiAwIDAgMC0yIDJ2MSIgLz4NCiAgPHBhdGggZD0iTTggMTloMiIgLz4NCiAgPHBhdGggZD0iTTggM2gyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/message-square-dashed
 * @see https://lucide.dev/icons/message-square-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const MessageSquareDashed = createLucideIcon('message-square-dashed', __iconNode);

export default MessageSquareDashed;
