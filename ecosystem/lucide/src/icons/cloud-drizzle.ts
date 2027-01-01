import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242' }],
  ['path', { d: 'M8 19v1' }],
  ['path', { d: 'M8 14v1' }],
  ['path', { d: 'M16 19v1' }],
  ['path', { d: 'M16 14v1' }],
  ['path', { d: 'M12 21v1' }],
  ['path', { d: 'M12 16v1' }],
];

/**
 * @component @name CloudDrizzle
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik00IDE0Ljg5OUE3IDcgMCAxIDEgMTUuNzEgOGgxLjc5YTQuNSA0LjUgMCAwIDEgMi41IDguMjQyIiAvPg0KICA8cGF0aCBkPSJNOCAxOXYxIiAvPg0KICA8cGF0aCBkPSJNOCAxNHYxIiAvPg0KICA8cGF0aCBkPSJNMTYgMTl2MSIgLz4NCiAgPHBhdGggZD0iTTE2IDE0djEiIC8+DQogIDxwYXRoIGQ9Ik0xMiAyMXYxIiAvPg0KICA8cGF0aCBkPSJNMTIgMTZ2MSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/cloud-drizzle
 * @see https://lucide.dev/icons/cloud-drizzle - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const CloudDrizzle = createLucideIcon('cloud-drizzle', __iconNode);

export default CloudDrizzle;
