import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 5H3' }],
  ['path', { d: 'M12 19H3' }],
  ['path', { d: 'M14 3v4' }],
  ['path', { d: 'M16 17v4' }],
  ['path', { d: 'M21 12h-9' }],
  ['path', { d: 'M21 19h-5' }],
  ['path', { d: 'M21 5h-7' }],
  ['path', { d: 'M8 10v4' }],
  ['path', { d: 'M8 12H3' }],
];

/**
 * @component @name SlidersHorizontal
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCA1SDMiIC8+DQogIDxwYXRoIGQ9Ik0xMiAxOUgzIiAvPg0KICA8cGF0aCBkPSJNMTQgM3Y0IiAvPg0KICA8cGF0aCBkPSJNMTYgMTd2NCIgLz4NCiAgPHBhdGggZD0iTTIxIDEyaC05IiAvPg0KICA8cGF0aCBkPSJNMjEgMTloLTUiIC8+DQogIDxwYXRoIGQ9Ik0yMSA1aC03IiAvPg0KICA8cGF0aCBkPSJNOCAxMHY0IiAvPg0KICA8cGF0aCBkPSJNOCAxMkgzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/sliders-horizontal
 * @see https://lucide.dev/icons/sliders-horizontal - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SlidersHorizontal = createLucideIcon('sliders-horizontal', __iconNode);

export default SlidersHorizontal;
