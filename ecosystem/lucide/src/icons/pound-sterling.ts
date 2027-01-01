import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M18 7c0-5.333-8-5.333-8 0' }],
  ['path', { d: 'M10 7v14' }],
  ['path', { d: 'M6 21h12' }],
  ['path', { d: 'M6 13h10' }],
];

/**
 * @component @name PoundSterling
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xOCA3YzAtNS4zMzMtOC01LjMzMy04IDAiIC8+DQogIDxwYXRoIGQ9Ik0xMCA3djE0IiAvPg0KICA8cGF0aCBkPSJNNiAyMWgxMiIgLz4NCiAgPHBhdGggZD0iTTYgMTNoMTAiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/pound-sterling
 * @see https://lucide.dev/icons/pound-sterling - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PoundSterling = createLucideIcon('pound-sterling', __iconNode);

export default PoundSterling;
