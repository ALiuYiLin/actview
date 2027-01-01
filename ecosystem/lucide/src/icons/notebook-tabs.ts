import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M2 6h4' }],
  ['path', { d: 'M2 10h4' }],
  ['path', { d: 'M2 14h4' }],
  ['path', { d: 'M2 18h4' }],
  ['rect', { width: '16', height: '20', x: '4', y: '2', rx: '2' }],
  ['path', { d: 'M15 2v20' }],
  ['path', { d: 'M15 7h5' }],
  ['path', { d: 'M15 12h5' }],
  ['path', { d: 'M15 17h5' }],
];

/**
 * @component @name NotebookTabs
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yIDZoNCIgLz4NCiAgPHBhdGggZD0iTTIgMTBoNCIgLz4NCiAgPHBhdGggZD0iTTIgMTRoNCIgLz4NCiAgPHBhdGggZD0iTTIgMThoNCIgLz4NCiAgPHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjIwIiB4PSI0IiB5PSIyIiByeD0iMiIgLz4NCiAgPHBhdGggZD0iTTE1IDJ2MjAiIC8+DQogIDxwYXRoIGQ9Ik0xNSA3aDUiIC8+DQogIDxwYXRoIGQ9Ik0xNSAxMmg1IiAvPg0KICA8cGF0aCBkPSJNMTUgMTdoNSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/notebook-tabs
 * @see https://lucide.dev/icons/notebook-tabs - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const NotebookTabs = createLucideIcon('notebook-tabs', __iconNode);

export default NotebookTabs;
