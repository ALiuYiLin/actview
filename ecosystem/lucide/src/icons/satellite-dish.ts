import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M4 10a7.31 7.31 0 0 0 10 10Z' }],
  ['path', { d: 'm9 15 3-3' }],
  ['path', { d: 'M17 13a6 6 0 0 0-6-6' }],
  ['path', { d: 'M21 13A10 10 0 0 0 11 3' }],
];

/**
 * @component @name SatelliteDish
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik00IDEwYTcuMzEgNy4zMSAwIDAgMCAxMCAxMFoiIC8+DQogIDxwYXRoIGQ9Im05IDE1IDMtMyIgLz4NCiAgPHBhdGggZD0iTTE3IDEzYTYgNiAwIDAgMC02LTYiIC8+DQogIDxwYXRoIGQ9Ik0yMSAxM0ExMCAxMCAwIDAgMCAxMSAzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/satellite-dish
 * @see https://lucide.dev/icons/satellite-dish - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SatelliteDish = createLucideIcon('satellite-dish', __iconNode);

export default SatelliteDish;
