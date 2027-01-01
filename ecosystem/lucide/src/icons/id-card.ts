import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M16 10h2' }],
  ['path', { d: 'M16 14h2' }],
  ['path', { d: 'M6.17 15a3 3 0 0 1 5.66 0' }],
  ['circle', { cx: '9', cy: '11', r: '2' }],
  ['rect', { x: '2', y: '5', width: '20', height: '14', rx: '2' }],
];

/**
 * @component @name IdCard
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNiAxMGgyIiAvPg0KICA8cGF0aCBkPSJNMTYgMTRoMiIgLz4NCiAgPHBhdGggZD0iTTYuMTcgMTVhMyAzIDAgMCAxIDUuNjYgMCIgLz4NCiAgPGNpcmNsZSBjeD0iOSIgY3k9IjExIiByPSIyIiAvPg0KICA8cmVjdCB4PSIyIiB5PSI1IiB3aWR0aD0iMjAiIGhlaWdodD0iMTQiIHJ4PSIyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/id-card
 * @see https://lucide.dev/icons/id-card - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const IdCard = createLucideIcon('id-card', __iconNode);

export default IdCard;
