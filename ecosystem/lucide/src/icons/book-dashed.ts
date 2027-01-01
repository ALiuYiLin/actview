import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 17h1.5' }],
  ['path', { d: 'M12 22h1.5' }],
  ['path', { d: 'M12 2h1.5' }],
  ['path', { d: 'M17.5 22H19a1 1 0 0 0 1-1' }],
  ['path', { d: 'M17.5 2H19a1 1 0 0 1 1 1v1.5' }],
  ['path', { d: 'M20 14v3h-2.5' }],
  ['path', { d: 'M20 8.5V10' }],
  ['path', { d: 'M4 10V8.5' }],
  ['path', { d: 'M4 19.5V14' }],
  ['path', { d: 'M4 4.5A2.5 2.5 0 0 1 6.5 2H8' }],
  ['path', { d: 'M8 22H6.5a1 1 0 0 1 0-5H8' }],
];

/**
 * @component @name BookDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxN2gxLjUiIC8+DQogIDxwYXRoIGQ9Ik0xMiAyMmgxLjUiIC8+DQogIDxwYXRoIGQ9Ik0xMiAyaDEuNSIgLz4NCiAgPHBhdGggZD0iTTE3LjUgMjJIMTlhMSAxIDAgMCAwIDEtMSIgLz4NCiAgPHBhdGggZD0iTTE3LjUgMkgxOWExIDEgMCAwIDEgMSAxdjEuNSIgLz4NCiAgPHBhdGggZD0iTTIwIDE0djNoLTIuNSIgLz4NCiAgPHBhdGggZD0iTTIwIDguNVYxMCIgLz4NCiAgPHBhdGggZD0iTTQgMTBWOC41IiAvPg0KICA8cGF0aCBkPSJNNCAxOS41VjE0IiAvPg0KICA8cGF0aCBkPSJNNCA0LjVBMi41IDIuNSAwIDAgMSA2LjUgMkg4IiAvPg0KICA8cGF0aCBkPSJNOCAyMkg2LjVhMSAxIDAgMCAxIDAtNUg4IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/book-dashed
 * @see https://lucide.dev/icons/book-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BookDashed = createLucideIcon('book-dashed', __iconNode);

export default BookDashed;
