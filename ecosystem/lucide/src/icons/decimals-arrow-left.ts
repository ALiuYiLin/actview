import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm13 21-3-3 3-3' }],
  ['path', { d: 'M20 18H10' }],
  ['path', { d: 'M3 11h.01' }],
  ['rect', { x: '6', y: '3', width: '5', height: '8', rx: '2.5' }],
];

/**
 * @component @name DecimalsArrowLeft
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xMyAyMS0zLTMgMy0zIiAvPg0KICA8cGF0aCBkPSJNMjAgMThIMTAiIC8+DQogIDxwYXRoIGQ9Ik0zIDExaC4wMSIgLz4NCiAgPHJlY3QgeD0iNiIgeT0iMyIgd2lkdGg9IjUiIGhlaWdodD0iOCIgcng9IjIuNSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/decimals-arrow-left
 * @see https://lucide.dev/icons/decimals-arrow-left - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const DecimalsArrowLeft = createLucideIcon('decimals-arrow-left', __iconNode);

export default DecimalsArrowLeft;
