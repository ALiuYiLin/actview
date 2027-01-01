import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M2 17 17 2' }],
  ['path', { d: 'm2 14 8 8' }],
  ['path', { d: 'm5 11 8 8' }],
  ['path', { d: 'm8 8 8 8' }],
  ['path', { d: 'm11 5 8 8' }],
  ['path', { d: 'm14 2 8 8' }],
  ['path', { d: 'M7 22 22 7' }],
];

/**
 * @component @name TrainTrack
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yIDE3IDE3IDIiIC8+DQogIDxwYXRoIGQ9Im0yIDE0IDggOCIgLz4NCiAgPHBhdGggZD0ibTUgMTEgOCA4IiAvPg0KICA8cGF0aCBkPSJtOCA4IDggOCIgLz4NCiAgPHBhdGggZD0ibTExIDUgOCA4IiAvPg0KICA8cGF0aCBkPSJtMTQgMiA4IDgiIC8+DQogIDxwYXRoIGQ9Ik03IDIyIDIyIDciIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/train-track
 * @see https://lucide.dev/icons/train-track - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TrainTrack = createLucideIcon('train-track', __iconNode);

export default TrainTrack;
