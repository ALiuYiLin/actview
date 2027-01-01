import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 5H2' }],
  ['path', { d: 'M6 12h12' }],
  ['path', { d: 'M9 19h6' }],
  ['path', { d: 'M16 5h6' }],
  ['path', { d: 'M19 8V2' }],
];

/**
 * @component @name ListFilterPlus
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiA1SDIiIC8+DQogIDxwYXRoIGQ9Ik02IDEyaDEyIiAvPg0KICA8cGF0aCBkPSJNOSAxOWg2IiAvPg0KICA8cGF0aCBkPSJNMTYgNWg2IiAvPg0KICA8cGF0aCBkPSJNMTkgOFYyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/list-filter-plus
 * @see https://lucide.dev/icons/list-filter-plus - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ListFilterPlus = createLucideIcon('list-filter-plus', __iconNode);

export default ListFilterPlus;
