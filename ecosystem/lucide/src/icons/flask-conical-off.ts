import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 2v2.343' }],
  ['path', { d: 'M14 2v6.343' }],
  ['path', { d: 'm2 2 20 20' }],
  ['path', { d: 'M20 20a2 2 0 0 1-2 2H6a2 2 0 0 1-1.755-2.96l5.227-9.563' }],
  ['path', { d: 'M6.453 15H15' }],
  ['path', { d: 'M8.5 2h7' }],
];

/**
 * @component @name FlaskConicalOff
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAydjIuMzQzIiAvPg0KICA8cGF0aCBkPSJNMTQgMnY2LjM0MyIgLz4NCiAgPHBhdGggZD0ibTIgMiAyMCAyMCIgLz4NCiAgPHBhdGggZD0iTTIwIDIwYTIgMiAwIDAgMS0yIDJINmEyIDIgMCAwIDEtMS43NTUtMi45Nmw1LjIyNy05LjU2MyIgLz4NCiAgPHBhdGggZD0iTTYuNDUzIDE1SDE1IiAvPg0KICA8cGF0aCBkPSJNOC41IDJoNyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/flask-conical-off
 * @see https://lucide.dev/icons/flask-conical-off - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const FlaskConicalOff = createLucideIcon('flask-conical-off', __iconNode);

export default FlaskConicalOff;
