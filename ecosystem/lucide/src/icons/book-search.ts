import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M11 22H5.5a1 1 0 0 1 0-5h4.501' }],
  ['path', { d: 'm21 22-1.879-1.878' }],
  ['path', { d: 'M3 19.5v-15A2.5 2.5 0 0 1 5.5 2H18a1 1 0 0 1 1 1v8' }],
  ['circle', { cx: '17', cy: '18', r: '3' }],
];

/**
 * @component @name BookSearch
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSAyMkg1LjVhMSAxIDAgMCAxIDAtNWg0LjUwMSIgLz4NCiAgPHBhdGggZD0ibTIxIDIyLTEuODc5LTEuODc4IiAvPg0KICA8cGF0aCBkPSJNMyAxOS41di0xNUEyLjUgMi41IDAgMCAxIDUuNSAySDE4YTEgMSAwIDAgMSAxIDF2OCIgLz4NCiAgPGNpcmNsZSBjeD0iMTciIGN5PSIxOCIgcj0iMyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/book-search
 * @see https://lucide.dev/icons/book-search - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BookSearch = createLucideIcon('book-search', __iconNode);

export default BookSearch;
