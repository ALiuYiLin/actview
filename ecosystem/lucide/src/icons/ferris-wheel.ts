import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '2' }],
  ['path', { d: 'M12 2v4' }],
  ['path', { d: 'm6.8 15-3.5 2' }],
  ['path', { d: 'm20.7 7-3.5 2' }],
  ['path', { d: 'M6.8 9 3.3 7' }],
  ['path', { d: 'm20.7 17-3.5-2' }],
  ['path', { d: 'm9 22 3-8 3 8' }],
  ['path', { d: 'M8 22h8' }],
  ['path', { d: 'M18 18.7a9 9 0 1 0-12 0' }],
];

/**
 * @component @name FerrisWheel
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjIiIC8+DQogIDxwYXRoIGQ9Ik0xMiAydjQiIC8+DQogIDxwYXRoIGQ9Im02LjggMTUtMy41IDIiIC8+DQogIDxwYXRoIGQ9Im0yMC43IDctMy41IDIiIC8+DQogIDxwYXRoIGQ9Ik02LjggOSAzLjMgNyIgLz4NCiAgPHBhdGggZD0ibTIwLjcgMTctMy41LTIiIC8+DQogIDxwYXRoIGQ9Im05IDIyIDMtOCAzIDgiIC8+DQogIDxwYXRoIGQ9Ik04IDIyaDgiIC8+DQogIDxwYXRoIGQ9Ik0xOCAxOC43YTkgOSAwIDEgMC0xMiAwIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/ferris-wheel
 * @see https://lucide.dev/icons/ferris-wheel - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const FerrisWheel = createLucideIcon('ferris-wheel', __iconNode);

export default FerrisWheel;
