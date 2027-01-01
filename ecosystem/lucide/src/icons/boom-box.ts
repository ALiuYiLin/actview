import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M4 9V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4' }],
  ['path', { d: 'M8 8v1' }],
  ['path', { d: 'M12 8v1' }],
  ['path', { d: 'M16 8v1' }],
  ['rect', { width: '20', height: '12', x: '2', y: '9', rx: '2' }],
  ['circle', { cx: '8', cy: '15', r: '2' }],
  ['circle', { cx: '16', cy: '15', r: '2' }],
];

/**
 * @component @name BoomBox
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik00IDlWNWEyIDIgMCAwIDEgMi0yaDEyYTIgMiAwIDAgMSAyIDJ2NCIgLz4NCiAgPHBhdGggZD0iTTggOHYxIiAvPg0KICA8cGF0aCBkPSJNMTIgOHYxIiAvPg0KICA8cGF0aCBkPSJNMTYgOHYxIiAvPg0KICA8cmVjdCB3aWR0aD0iMjAiIGhlaWdodD0iMTIiIHg9IjIiIHk9IjkiIHJ4PSIyIiAvPg0KICA8Y2lyY2xlIGN4PSI4IiBjeT0iMTUiIHI9IjIiIC8+DQogIDxjaXJjbGUgY3g9IjE2IiBjeT0iMTUiIHI9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/boom-box
 * @see https://lucide.dev/icons/boom-box - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BoomBox = createLucideIcon('boom-box', __iconNode);

export default BoomBox;
