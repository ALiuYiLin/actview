import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '20', height: '8', x: '2', y: '14', rx: '2' }],
  ['path', { d: 'M6.01 18H6' }],
  ['path', { d: 'M10.01 18H10' }],
  ['path', { d: 'M15 10v4' }],
  ['path', { d: 'M17.84 7.17a4 4 0 0 0-5.66 0' }],
  ['path', { d: 'M20.66 4.34a8 8 0 0 0-11.31 0' }],
];

/**
 * @component @name Router
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSI4IiB4PSIyIiB5PSIxNCIgcng9IjIiIC8+DQogIDxwYXRoIGQ9Ik02LjAxIDE4SDYiIC8+DQogIDxwYXRoIGQ9Ik0xMC4wMSAxOEgxMCIgLz4NCiAgPHBhdGggZD0iTTE1IDEwdjQiIC8+DQogIDxwYXRoIGQ9Ik0xNy44NCA3LjE3YTQgNCAwIDAgMC01LjY2IDAiIC8+DQogIDxwYXRoIGQ9Ik0yMC42NiA0LjM0YTggOCAwIDAgMC0xMS4zMSAwIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/router
 * @see https://lucide.dev/icons/router - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Router = createLucideIcon('router', __iconNode);

export default Router;
