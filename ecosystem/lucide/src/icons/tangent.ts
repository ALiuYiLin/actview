import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '17', cy: '4', r: '2' }],
  ['path', { d: 'M15.59 5.41 5.41 15.59' }],
  ['circle', { cx: '4', cy: '17', r: '2' }],
  ['path', { d: 'M12 22s-4-9-1.5-11.5S22 12 22 12' }],
];

/**
 * @component @name Tangent
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjE3IiBjeT0iNCIgcj0iMiIgLz4NCiAgPHBhdGggZD0iTTE1LjU5IDUuNDEgNS40MSAxNS41OSIgLz4NCiAgPGNpcmNsZSBjeD0iNCIgY3k9IjE3IiByPSIyIiAvPg0KICA8cGF0aCBkPSJNMTIgMjJzLTQtOS0xLjUtMTEuNVMyMiAxMiAyMiAxMiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/tangent
 * @see https://lucide.dev/icons/tangent - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Tangent = createLucideIcon('tangent', __iconNode);

export default Tangent;
