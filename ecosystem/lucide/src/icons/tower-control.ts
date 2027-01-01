import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z' }],
  ['path', { d: 'M8 13v9' }],
  ['path', { d: 'M16 22v-9' }],
  ['path', { d: 'm9 6 1 7' }],
  ['path', { d: 'm15 6-1 7' }],
  ['path', { d: 'M12 6V2' }],
  ['path', { d: 'M13 2h-2' }],
];

/**
 * @component @name TowerControl
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xOC4yIDEyLjI3IDIwIDZINGwxLjggNi4yN2ExIDEgMCAwIDAgLjk1LjczaDEwLjVhMSAxIDAgMCAwIC45Ni0uNzNaIiAvPg0KICA8cGF0aCBkPSJNOCAxM3Y5IiAvPg0KICA8cGF0aCBkPSJNMTYgMjJ2LTkiIC8+DQogIDxwYXRoIGQ9Im05IDYgMSA3IiAvPg0KICA8cGF0aCBkPSJtMTUgNi0xIDciIC8+DQogIDxwYXRoIGQ9Ik0xMiA2VjIiIC8+DQogIDxwYXRoIGQ9Ik0xMyAyaC0yIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/tower-control
 * @see https://lucide.dev/icons/tower-control - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TowerControl = createLucideIcon('tower-control', __iconNode);

export default TowerControl;
