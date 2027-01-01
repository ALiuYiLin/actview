import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 20v2' }],
  ['path', { d: 'M12 2v2' }],
  ['path', { d: 'M17 20v2' }],
  ['path', { d: 'M17 2v2' }],
  ['path', { d: 'M2 12h2' }],
  ['path', { d: 'M2 17h2' }],
  ['path', { d: 'M2 7h2' }],
  ['path', { d: 'M20 12h2' }],
  ['path', { d: 'M20 17h2' }],
  ['path', { d: 'M20 7h2' }],
  ['path', { d: 'M7 20v2' }],
  ['path', { d: 'M7 2v2' }],
  ['rect', { x: '4', y: '4', width: '16', height: '16', rx: '2' }],
  ['rect', { x: '8', y: '8', width: '8', height: '8', rx: '1' }],
];

/**
 * @component @name Cpu
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAyMHYyIiAvPg0KICA8cGF0aCBkPSJNMTIgMnYyIiAvPg0KICA8cGF0aCBkPSJNMTcgMjB2MiIgLz4NCiAgPHBhdGggZD0iTTE3IDJ2MiIgLz4NCiAgPHBhdGggZD0iTTIgMTJoMiIgLz4NCiAgPHBhdGggZD0iTTIgMTdoMiIgLz4NCiAgPHBhdGggZD0iTTIgN2gyIiAvPg0KICA8cGF0aCBkPSJNMjAgMTJoMiIgLz4NCiAgPHBhdGggZD0iTTIwIDE3aDIiIC8+DQogIDxwYXRoIGQ9Ik0yMCA3aDIiIC8+DQogIDxwYXRoIGQ9Ik03IDIwdjIiIC8+DQogIDxwYXRoIGQ9Ik03IDJ2MiIgLz4NCiAgPHJlY3QgeD0iNCIgeT0iNCIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiByeD0iMiIgLz4NCiAgPHJlY3QgeD0iOCIgeT0iOCIgd2lkdGg9IjgiIGhlaWdodD0iOCIgcng9IjEiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/cpu
 * @see https://lucide.dev/icons/cpu - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Cpu = createLucideIcon('cpu', __iconNode);

export default Cpu;
