import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M14 19V7a2 2 0 0 0-2-2H9' }],
  ['path', { d: 'M15 19H9' }],
  ['path', { d: 'M19 19h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14' }],
  ['path', { d: 'M2 13v5a1 1 0 0 0 1 1h2' }],
  ['path', { d: 'M4 3 2.15 5.15a.495.495 0 0 0 .35.86h2.15a.47.47 0 0 1 .35.86L3 9.02' }],
  ['circle', { cx: '17', cy: '19', r: '2' }],
  ['circle', { cx: '7', cy: '19', r: '2' }],
];

/**
 * @component @name TruckElectric
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNCAxOVY3YTIgMiAwIDAgMC0yLTJIOSIgLz4NCiAgPHBhdGggZD0iTTE1IDE5SDkiIC8+DQogIDxwYXRoIGQ9Ik0xOSAxOWgyYTEgMSAwIDAgMCAxLTF2LTMuNjVhMSAxIDAgMCAwLS4yMi0uNjJMMTguMyA5LjM4YTEgMSAwIDAgMC0uNzgtLjM4SDE0IiAvPg0KICA8cGF0aCBkPSJNMiAxM3Y1YTEgMSAwIDAgMCAxIDFoMiIgLz4NCiAgPHBhdGggZD0iTTQgMyAyLjE1IDUuMTVhLjQ5NS40OTUgMCAwIDAgLjM1Ljg2aDIuMTVhLjQ3LjQ3IDAgMCAxIC4zNS44NkwzIDkuMDIiIC8+DQogIDxjaXJjbGUgY3g9IjE3IiBjeT0iMTkiIHI9IjIiIC8+DQogIDxjaXJjbGUgY3g9IjciIGN5PSIxOSIgcj0iMiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/truck-electric
 * @see https://lucide.dev/icons/truck-electric - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TruckElectric = createLucideIcon('truck-electric', __iconNode);

export default TruckElectric;
