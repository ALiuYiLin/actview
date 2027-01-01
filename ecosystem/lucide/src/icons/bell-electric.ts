import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M18.518 17.347A7 7 0 0 1 14 19' }],
  ['path', { d: 'M18.8 4A11 11 0 0 1 20 9' }],
  ['path', { d: 'M9 9h.01' }],
  ['circle', { cx: '20', cy: '16', r: '2' }],
  ['circle', { cx: '9', cy: '9', r: '7' }],
  ['rect', { x: '4', y: '16', width: '10', height: '6', rx: '2' }],
];

/**
 * @component @name BellElectric
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xOC41MTggMTcuMzQ3QTcgNyAwIDAgMSAxNCAxOSIgLz4NCiAgPHBhdGggZD0iTTE4LjggNEExMSAxMSAwIDAgMSAyMCA5IiAvPg0KICA8cGF0aCBkPSJNOSA5aC4wMSIgLz4NCiAgPGNpcmNsZSBjeD0iMjAiIGN5PSIxNiIgcj0iMiIgLz4NCiAgPGNpcmNsZSBjeD0iOSIgY3k9IjkiIHI9IjciIC8+DQogIDxyZWN0IHg9IjQiIHk9IjE2IiB3aWR0aD0iMTAiIGhlaWdodD0iNiIgcng9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/bell-electric
 * @see https://lucide.dev/icons/bell-electric - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BellElectric = createLucideIcon('bell-electric', __iconNode);

export default BellElectric;
