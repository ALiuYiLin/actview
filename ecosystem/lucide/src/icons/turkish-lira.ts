import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M15 4 5 9' }],
  ['path', { d: 'm15 8.5-10 5' }],
  ['path', { d: 'M18 12a9 9 0 0 1-9 9V3' }],
];

/**
 * @component @name TurkishLira
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNSA0IDUgOSIgLz4NCiAgPHBhdGggZD0ibTE1IDguNS0xMCA1IiAvPg0KICA8cGF0aCBkPSJNMTggMTJhOSA5IDAgMCAxLTkgOVYzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/turkish-lira
 * @see https://lucide.dev/icons/turkish-lira - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TurkishLira = createLucideIcon('turkish-lira', __iconNode);

export default TurkishLira;
