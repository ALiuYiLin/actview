import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10.17 4.193a2 2 0 0 1 3.666.013' }],
  ['path', { d: 'M14 21h2' }],
  ['path', { d: 'm15.874 7.743 1 1.732' }],
  ['path', { d: 'm18.849 12.952 1 1.732' }],
  ['path', { d: 'M21.824 18.18a2 2 0 0 1-1.835 2.824' }],
  ['path', { d: 'M4.024 21a2 2 0 0 1-1.839-2.839' }],
  ['path', { d: 'm5.136 12.952-1 1.732' }],
  ['path', { d: 'M8 21h2' }],
  ['path', { d: 'm8.102 7.743-1 1.732' }],
];

/**
 * @component @name TriangleDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMC4xNyA0LjE5M2EyIDIgMCAwIDEgMy42NjYuMDEzIiAvPg0KICA8cGF0aCBkPSJNMTQgMjFoMiIgLz4NCiAgPHBhdGggZD0ibTE1Ljg3NCA3Ljc0MyAxIDEuNzMyIiAvPg0KICA8cGF0aCBkPSJtMTguODQ5IDEyLjk1MiAxIDEuNzMyIiAvPg0KICA8cGF0aCBkPSJNMjEuODI0IDE4LjE4YTIgMiAwIDAgMS0xLjgzNSAyLjgyNCIgLz4NCiAgPHBhdGggZD0iTTQuMDI0IDIxYTIgMiAwIDAgMS0xLjgzOS0yLjgzOSIgLz4NCiAgPHBhdGggZD0ibTUuMTM2IDEyLjk1Mi0xIDEuNzMyIiAvPg0KICA8cGF0aCBkPSJNOCAyMWgyIiAvPg0KICA8cGF0aCBkPSJtOC4xMDIgNy43NDMtMSAxLjczMiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/triangle-dashed
 * @see https://lucide.dev/icons/triangle-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TriangleDashed = createLucideIcon('triangle-dashed', __iconNode);

export default TriangleDashed;
