import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 2v20' }],
  ['path', { d: 'M2 5h20' }],
  ['path', { d: 'M3 3v2' }],
  ['path', { d: 'M7 3v2' }],
  ['path', { d: 'M17 3v2' }],
  ['path', { d: 'M21 3v2' }],
  ['path', { d: 'm19 5-7 7-7-7' }],
];

/**
 * @component @name UtilityPole
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAydjIwIiAvPg0KICA8cGF0aCBkPSJNMiA1aDIwIiAvPg0KICA8cGF0aCBkPSJNMyAzdjIiIC8+DQogIDxwYXRoIGQ9Ik03IDN2MiIgLz4NCiAgPHBhdGggZD0iTTE3IDN2MiIgLz4NCiAgPHBhdGggZD0iTTIxIDN2MiIgLz4NCiAgPHBhdGggZD0ibTE5IDUtNyA3LTctNyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/utility-pole
 * @see https://lucide.dev/icons/utility-pole - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const UtilityPole = createLucideIcon('utility-pole', __iconNode);

export default UtilityPole;
