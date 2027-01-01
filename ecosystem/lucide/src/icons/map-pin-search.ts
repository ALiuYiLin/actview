import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  [
    'path',
    {
      d: 'M 12.248 21.969 a 1 1 0 0 1 -0.849 -0.17 C 9.539 20.193 4 14.993 4 10 a 8 8 0 0 1 16 0 C 20 10.42 19.961 10.841 19.888 11.262',
    },
  ],
  ['path', { d: 'm22 22-1.88-1.88' }],
  ['circle', { cx: '12', cy: '10', r: '3' }],
  ['circle', { cx: '18', cy: '18', r: '3' }],
];

/**
 * @component @name MapPinSearch
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0gMTIuMjQ4IDIxLjk2OSBhIDEgMSAwIDAgMSAtMC44NDkgLTAuMTcgQyA5LjUzOSAyMC4xOTMgNCAxNC45OTMgNCAxMCBhIDggOCAwIDAgMSAxNiAwIEMgMjAgMTAuNDIgMTkuOTYxIDEwLjg0MSAxOS44ODggMTEuMjYyIiAvPg0KICA8cGF0aCBkPSJtMjIgMjItMS44OC0xLjg4IiAvPg0KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjEwIiByPSIzIiAvPg0KICA8Y2lyY2xlIGN4PSIxOCIgY3k9IjE4IiByPSIzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/map-pin-search
 * @see https://lucide.dev/icons/map-pin-search - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const MapPinSearch = createLucideIcon('map-pin-search', __iconNode);

export default MapPinSearch;
