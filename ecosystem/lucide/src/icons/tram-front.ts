import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '16', height: '16', x: '4', y: '3', rx: '2' }],
  ['path', { d: 'M4 11h16' }],
  ['path', { d: 'M12 3v8' }],
  ['path', { d: 'm8 19-2 3' }],
  ['path', { d: 'm18 22-2-3' }],
  ['path', { d: 'M8 15h.01' }],
  ['path', { d: 'M16 15h.01' }],
];

/**
 * @component @name TramFront
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgeD0iNCIgeT0iMyIgcng9IjIiIC8+DQogIDxwYXRoIGQ9Ik00IDExaDE2IiAvPg0KICA8cGF0aCBkPSJNMTIgM3Y4IiAvPg0KICA8cGF0aCBkPSJtOCAxOS0yIDMiIC8+DQogIDxwYXRoIGQ9Im0xOCAyMi0yLTMiIC8+DQogIDxwYXRoIGQ9Ik04IDE1aC4wMSIgLz4NCiAgPHBhdGggZD0iTTE2IDE1aC4wMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/tram-front
 * @see https://lucide.dev/icons/tram-front - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TramFront = createLucideIcon('tram-front', __iconNode);

export default TramFront;
