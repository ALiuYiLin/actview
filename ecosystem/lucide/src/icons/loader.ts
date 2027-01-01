import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 2v4' }],
  ['path', { d: 'm16.2 7.8 2.9-2.9' }],
  ['path', { d: 'M18 12h4' }],
  ['path', { d: 'm16.2 16.2 2.9 2.9' }],
  ['path', { d: 'M12 18v4' }],
  ['path', { d: 'm4.9 19.1 2.9-2.9' }],
  ['path', { d: 'M2 12h4' }],
  ['path', { d: 'm4.9 4.9 2.9 2.9' }],
];

/**
 * @component @name Loader
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAydjQiIC8+DQogIDxwYXRoIGQ9Im0xNi4yIDcuOCAyLjktMi45IiAvPg0KICA8cGF0aCBkPSJNMTggMTJoNCIgLz4NCiAgPHBhdGggZD0ibTE2LjIgMTYuMiAyLjkgMi45IiAvPg0KICA8cGF0aCBkPSJNMTIgMTh2NCIgLz4NCiAgPHBhdGggZD0ibTQuOSAxOS4xIDIuOS0yLjkiIC8+DQogIDxwYXRoIGQ9Ik0yIDEyaDQiIC8+DQogIDxwYXRoIGQ9Im00LjkgNC45IDIuOSAyLjkiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/loader
 * @see https://lucide.dev/icons/loader - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Loader = createLucideIcon('loader', __iconNode);

export default Loader;
