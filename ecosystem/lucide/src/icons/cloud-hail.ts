import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242' }],
  ['path', { d: 'M16 14v2' }],
  ['path', { d: 'M8 14v2' }],
  ['path', { d: 'M16 20h.01' }],
  ['path', { d: 'M8 20h.01' }],
  ['path', { d: 'M12 16v2' }],
  ['path', { d: 'M12 22h.01' }],
];

/**
 * @component @name CloudHail
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik00IDE0Ljg5OUE3IDcgMCAxIDEgMTUuNzEgOGgxLjc5YTQuNSA0LjUgMCAwIDEgMi41IDguMjQyIiAvPg0KICA8cGF0aCBkPSJNMTYgMTR2MiIgLz4NCiAgPHBhdGggZD0iTTggMTR2MiIgLz4NCiAgPHBhdGggZD0iTTE2IDIwaC4wMSIgLz4NCiAgPHBhdGggZD0iTTggMjBoLjAxIiAvPg0KICA8cGF0aCBkPSJNMTIgMTZ2MiIgLz4NCiAgPHBhdGggZD0iTTEyIDIyaC4wMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/cloud-hail
 * @see https://lucide.dev/icons/cloud-hail - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const CloudHail = createLucideIcon('cloud-hail', __iconNode);

export default CloudHail;
