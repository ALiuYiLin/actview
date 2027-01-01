import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 20h4' }],
  ['path', { d: 'M12 16v6' }],
  ['path', { d: 'M17 2h4v4' }],
  ['path', { d: 'm21 2-5.46 5.46' }],
  ['circle', { cx: '12', cy: '11', r: '5' }],
];

/**
 * @component @name VenusAndMars
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAyMGg0IiAvPg0KICA8cGF0aCBkPSJNMTIgMTZ2NiIgLz4NCiAgPHBhdGggZD0iTTE3IDJoNHY0IiAvPg0KICA8cGF0aCBkPSJtMjEgMi01LjQ2IDUuNDYiIC8+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTEiIHI9IjUiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/venus-and-mars
 * @see https://lucide.dev/icons/venus-and-mars - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const VenusAndMars = createLucideIcon('venus-and-mars', __iconNode);

export default VenusAndMars;
