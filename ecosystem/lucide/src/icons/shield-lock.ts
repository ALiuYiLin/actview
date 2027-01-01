import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  [
    'path',
    {
      d: 'M20 9.807V6a1 1 0 00-1-1c-2 0-4.49-1.19-6.24-2.72a1.17 1.17 0 00-1.52 0C9.5 3.8 7 5 5 5a1 1 0 00-1 1v7c0 3.88 2.107 6.254 5 7.796',
    },
  ],
  ['path', { d: 'M19 17v-2a2 2 0 00-4 0v2' }],
  ['rect', { x: '13', y: '17', width: '8', height: '5', rx: '1' }],
];

/**
 * @component @name ShieldLock
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yMCA5LjgwN1Y2YTEgMSAwIDAwLTEtMWMtMiAwLTQuNDktMS4xOS02LjI0LTIuNzJhMS4xNyAxLjE3IDAgMDAtMS41MiAwQzkuNSAzLjggNyA1IDUgNWExIDEgMCAwMC0xIDF2N2MwIDMuODggMi4xMDcgNi4yNTQgNSA3Ljc5NiIgLz4NCiAgPHBhdGggZD0iTTE5IDE3di0yYTIgMiAwIDAwLTQgMHYyIiAvPg0KICA8cmVjdCB4PSIxMyIgeT0iMTciIHdpZHRoPSI4IiBoZWlnaHQ9IjUiIHJ4PSIxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/shield-lock
 * @see https://lucide.dev/icons/shield-lock - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ShieldLock = createLucideIcon('shield-lock', __iconNode);

export default ShieldLock;
