import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 10 7 7' }],
  ['path', { d: 'm10 14-3 3' }],
  ['path', { d: 'm14 10 3-3' }],
  ['path', { d: 'm14 14 3 3' }],
  ['path', { d: 'M14.205 4.139a4 4 0 1 1 5.439 5.863' }],
  ['path', { d: 'M19.637 14a4 4 0 1 1-5.432 5.868' }],
  ['path', { d: 'M4.367 10a4 4 0 1 1 5.438-5.862' }],
  ['path', { d: 'M9.795 19.862a4 4 0 1 1-5.429-5.873' }],
  ['rect', { x: '10', y: '8', width: '4', height: '8', rx: '1' }],
];

/**
 * @component @name Drone
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAxMCA3IDciIC8+DQogIDxwYXRoIGQ9Im0xMCAxNC0zIDMiIC8+DQogIDxwYXRoIGQ9Im0xNCAxMCAzLTMiIC8+DQogIDxwYXRoIGQ9Im0xNCAxNCAzIDMiIC8+DQogIDxwYXRoIGQ9Ik0xNC4yMDUgNC4xMzlhNCA0IDAgMSAxIDUuNDM5IDUuODYzIiAvPg0KICA8cGF0aCBkPSJNMTkuNjM3IDE0YTQgNCAwIDEgMS01LjQzMiA1Ljg2OCIgLz4NCiAgPHBhdGggZD0iTTQuMzY3IDEwYTQgNCAwIDEgMSA1LjQzOC01Ljg2MiIgLz4NCiAgPHBhdGggZD0iTTkuNzk1IDE5Ljg2MmE0IDQgMCAxIDEtNS40MjktNS44NzMiIC8+DQogIDxyZWN0IHg9IjEwIiB5PSI4IiB3aWR0aD0iNCIgaGVpZ2h0PSI4IiByeD0iMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/drone
 * @see https://lucide.dev/icons/drone - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Drone = createLucideIcon('drone', __iconNode);

export default Drone;
