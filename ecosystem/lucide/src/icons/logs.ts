import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M3 5h1' }],
  ['path', { d: 'M3 12h1' }],
  ['path', { d: 'M3 19h1' }],
  ['path', { d: 'M8 5h1' }],
  ['path', { d: 'M8 12h1' }],
  ['path', { d: 'M8 19h1' }],
  ['path', { d: 'M13 5h8' }],
  ['path', { d: 'M13 12h8' }],
  ['path', { d: 'M13 19h8' }],
];

/**
 * @component @name Logs
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0zIDVoMSIgLz4NCiAgPHBhdGggZD0iTTMgMTJoMSIgLz4NCiAgPHBhdGggZD0iTTMgMTloMSIgLz4NCiAgPHBhdGggZD0iTTggNWgxIiAvPg0KICA8cGF0aCBkPSJNOCAxMmgxIiAvPg0KICA8cGF0aCBkPSJNOCAxOWgxIiAvPg0KICA8cGF0aCBkPSJNMTMgNWg4IiAvPg0KICA8cGF0aCBkPSJNMTMgMTJoOCIgLz4NCiAgPHBhdGggZD0iTTEzIDE5aDgiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/logs
 * @see https://lucide.dev/icons/logs - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Logs = createLucideIcon('logs', __iconNode);

export default Logs;
