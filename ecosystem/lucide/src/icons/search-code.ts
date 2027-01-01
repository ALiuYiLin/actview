import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm13 13.5 2-2.5-2-2.5' }],
  ['path', { d: 'm21 21-4.3-4.3' }],
  ['path', { d: 'M9 8.5 7 11l2 2.5' }],
  ['circle', { cx: '11', cy: '11', r: '8' }],
];

/**
 * @component @name SearchCode
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xMyAxMy41IDItMi41LTItMi41IiAvPg0KICA8cGF0aCBkPSJtMjEgMjEtNC4zLTQuMyIgLz4NCiAgPHBhdGggZD0iTTkgOC41IDcgMTFsMiAyLjUiIC8+DQogIDxjaXJjbGUgY3g9IjExIiBjeT0iMTEiIHI9IjgiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/search-code
 * @see https://lucide.dev/icons/search-code - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SearchCode = createLucideIcon('search-code', __iconNode);

export default SearchCode;
