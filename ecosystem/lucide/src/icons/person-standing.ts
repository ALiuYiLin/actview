import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '5', r: '1' }],
  ['path', { d: 'm9 20 3-6 3 6' }],
  ['path', { d: 'm6 8 6 2 6-2' }],
  ['path', { d: 'M12 10v4' }],
];

/**
 * @component @name PersonStanding
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iNSIgcj0iMSIgLz4NCiAgPHBhdGggZD0ibTkgMjAgMy02IDMgNiIgLz4NCiAgPHBhdGggZD0ibTYgOCA2IDIgNi0yIiAvPg0KICA8cGF0aCBkPSJNMTIgMTB2NCIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/person-standing
 * @see https://lucide.dev/icons/person-standing - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PersonStanding = createLucideIcon('person-standing', __iconNode);

export default PersonStanding;
