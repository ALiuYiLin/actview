import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M16 7h.01' }],
  ['path', { d: 'M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20' }],
  ['path', { d: 'm20 7 2 .5-2 .5' }],
  ['path', { d: 'M10 18v3' }],
  ['path', { d: 'M14 17.75V21' }],
  ['path', { d: 'M7 18a6 6 0 0 0 3.84-10.61' }],
];

/**
 * @component @name Bird
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNiA3aC4wMSIgLz4NCiAgPHBhdGggZD0iTTMuNCAxOEgxMmE4IDggMCAwIDAgOC04VjdhNCA0IDAgMCAwLTcuMjgtMi4zTDIgMjAiIC8+DQogIDxwYXRoIGQ9Im0yMCA3IDIgLjUtMiAuNSIgLz4NCiAgPHBhdGggZD0iTTEwIDE4djMiIC8+DQogIDxwYXRoIGQ9Ik0xNCAxNy43NVYyMSIgLz4NCiAgPHBhdGggZD0iTTcgMThhNiA2IDAgMCAwIDMuODQtMTAuNjEiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/bird
 * @see https://lucide.dev/icons/bird - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Bird = createLucideIcon('bird', __iconNode);

export default Bird;
