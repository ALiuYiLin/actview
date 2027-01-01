import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm15 18-.722-3.25' }],
  ['path', { d: 'M2 8a10.645 10.645 0 0 0 20 0' }],
  ['path', { d: 'm20 15-1.726-2.05' }],
  ['path', { d: 'm4 15 1.726-2.05' }],
  ['path', { d: 'm9 18 .722-3.25' }],
];

/**
 * @component @name EyeClosed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xNSAxOC0uNzIyLTMuMjUiIC8+DQogIDxwYXRoIGQ9Ik0yIDhhMTAuNjQ1IDEwLjY0NSAwIDAgMCAyMCAwIiAvPg0KICA8cGF0aCBkPSJtMjAgMTUtMS43MjYtMi4wNSIgLz4NCiAgPHBhdGggZD0ibTQgMTUgMS43MjYtMi4wNSIgLz4NCiAgPHBhdGggZD0ibTkgMTggLjcyMi0zLjI1IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/eye-closed
 * @see https://lucide.dev/icons/eye-closed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const EyeClosed = createLucideIcon('eye-closed', __iconNode);

export default EyeClosed;
