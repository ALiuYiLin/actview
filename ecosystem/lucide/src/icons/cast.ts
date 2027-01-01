import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6' }],
  ['path', { d: 'M2 12a9 9 0 0 1 8 8' }],
  ['path', { d: 'M2 16a5 5 0 0 1 4 4' }],
  ['line', { x1: '2', x2: '2.01', y1: '20', y2: '20' }],
];

/**
 * @component @name Cast
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yIDhWNmEyIDIgMCAwIDEgMi0yaDE2YTIgMiAwIDAgMSAyIDJ2MTJhMiAyIDAgMCAxLTIgMmgtNiIgLz4NCiAgPHBhdGggZD0iTTIgMTJhOSA5IDAgMCAxIDggOCIgLz4NCiAgPHBhdGggZD0iTTIgMTZhNSA1IDAgMCAxIDQgNCIgLz4NCiAgPGxpbmUgeDE9IjIiIHgyPSIyLjAxIiB5MT0iMjAiIHkyPSIyMCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/cast
 * @see https://lucide.dev/icons/cast - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Cast = createLucideIcon('cast', __iconNode);

export default Cast;
