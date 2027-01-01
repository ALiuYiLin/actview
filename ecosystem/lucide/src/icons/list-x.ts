import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M16 5H3' }],
  ['path', { d: 'M11 12H3' }],
  ['path', { d: 'M16 19H3' }],
  ['path', { d: 'm15.5 9.5 5 5' }],
  ['path', { d: 'm20.5 9.5-5 5' }],
];

/**
 * @component @name ListX
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNiA1SDMiIC8+DQogIDxwYXRoIGQ9Ik0xMSAxMkgzIiAvPg0KICA8cGF0aCBkPSJNMTYgMTlIMyIgLz4NCiAgPHBhdGggZD0ibTE1LjUgOS41IDUgNSIgLz4NCiAgPHBhdGggZD0ibTIwLjUgOS41LTUgNSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/list-x
 * @see https://lucide.dev/icons/list-x - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ListX = createLucideIcon('list-x', __iconNode);

export default ListX;
