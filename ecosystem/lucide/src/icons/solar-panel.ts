import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M11 2h2' }],
  ['path', { d: 'm14.28 14-4.56 8' }],
  ['path', { d: 'm21 22-1.558-4H4.558' }],
  ['path', { d: 'M3 10v2' }],
  [
    'path',
    {
      d: 'M6.245 15.04A2 2 0 0 1 8 14h12a1 1 0 0 1 .864 1.505l-3.11 5.457A2 2 0 0 1 16 22H4a1 1 0 0 1-.863-1.506z',
    },
  ],
  ['path', { d: 'M7 2a4 4 0 0 1-4 4' }],
  ['path', { d: 'm8.66 7.66 1.41 1.41' }],
];

/**
 * @component @name SolarPanel
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSAyaDIiIC8+DQogIDxwYXRoIGQ9Im0xNC4yOCAxNC00LjU2IDgiIC8+DQogIDxwYXRoIGQ9Im0yMSAyMi0xLjU1OC00SDQuNTU4IiAvPg0KICA8cGF0aCBkPSJNMyAxMHYyIiAvPg0KICA8cGF0aCBkPSJNNi4yNDUgMTUuMDRBMiAyIDAgMCAxIDggMTRoMTJhMSAxIDAgMCAxIC44NjQgMS41MDVsLTMuMTEgNS40NTdBMiAyIDAgMCAxIDE2IDIySDRhMSAxIDAgMCAxLS44NjMtMS41MDZ6IiAvPg0KICA8cGF0aCBkPSJNNyAyYTQgNCAwIDAgMS00IDQiIC8+DQogIDxwYXRoIGQ9Im04LjY2IDcuNjYgMS40MSAxLjQxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/solar-panel
 * @see https://lucide.dev/icons/solar-panel - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SolarPanel = createLucideIcon('solar-panel', __iconNode);

export default SolarPanel;
