import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M16 5H3' }],
  ['path', { d: 'M16 12H3' }],
  ['path', { d: 'M16 19H3' }],
  ['path', { d: 'M21 5h.01' }],
  ['path', { d: 'M21 12h.01' }],
  ['path', { d: 'M21 19h.01' }],
];

/**
 * @component @name TableOfContents
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNiA1SDMiIC8+DQogIDxwYXRoIGQ9Ik0xNiAxMkgzIiAvPg0KICA8cGF0aCBkPSJNMTYgMTlIMyIgLz4NCiAgPHBhdGggZD0iTTIxIDVoLjAxIiAvPg0KICA8cGF0aCBkPSJNMjEgMTJoLjAxIiAvPg0KICA8cGF0aCBkPSJNMjEgMTloLjAxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/table-of-contents
 * @see https://lucide.dev/icons/table-of-contents - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TableOfContents = createLucideIcon('table-of-contents', __iconNode);

export default TableOfContents;
