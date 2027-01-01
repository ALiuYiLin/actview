import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm2 2 8 8' }],
  ['path', { d: 'm22 2-8 8' }],
  ['ellipse', { cx: '12', cy: '9', rx: '10', ry: '5' }],
  ['path', { d: 'M7 13.4v7.9' }],
  ['path', { d: 'M12 14v8' }],
  ['path', { d: 'M17 13.4v7.9' }],
  ['path', { d: 'M2 9v8a10 5 0 0 0 20 0V9' }],
];

/**
 * @component @name Drum
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0yIDIgOCA4IiAvPg0KICA8cGF0aCBkPSJtMjIgMi04IDgiIC8+DQogIDxlbGxpcHNlIGN4PSIxMiIgY3k9IjkiIHJ4PSIxMCIgcnk9IjUiIC8+DQogIDxwYXRoIGQ9Ik03IDEzLjR2Ny45IiAvPg0KICA8cGF0aCBkPSJNMTIgMTR2OCIgLz4NCiAgPHBhdGggZD0iTTE3IDEzLjR2Ny45IiAvPg0KICA8cGF0aCBkPSJNMiA5djhhMTAgNSAwIDAgMCAyMCAwVjkiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/drum
 * @see https://lucide.dev/icons/drum - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Drum = createLucideIcon('drum', __iconNode);

export default Drum;
