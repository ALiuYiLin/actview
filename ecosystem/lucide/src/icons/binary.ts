import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { x: '14', y: '14', width: '4', height: '6', rx: '2' }],
  ['rect', { x: '6', y: '4', width: '4', height: '6', rx: '2' }],
  ['path', { d: 'M6 20h4' }],
  ['path', { d: 'M14 10h4' }],
  ['path', { d: 'M6 14h2v6' }],
  ['path', { d: 'M14 4h2v6' }],
];

/**
 * @component @name Binary
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHg9IjE0IiB5PSIxNCIgd2lkdGg9IjQiIGhlaWdodD0iNiIgcng9IjIiIC8+DQogIDxyZWN0IHg9IjYiIHk9IjQiIHdpZHRoPSI0IiBoZWlnaHQ9IjYiIHJ4PSIyIiAvPg0KICA8cGF0aCBkPSJNNiAyMGg0IiAvPg0KICA8cGF0aCBkPSJNMTQgMTBoNCIgLz4NCiAgPHBhdGggZD0iTTYgMTRoMnY2IiAvPg0KICA8cGF0aCBkPSJNMTQgNGgydjYiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/binary
 * @see https://lucide.dev/icons/binary - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Binary = createLucideIcon('binary', __iconNode);

export default Binary;
