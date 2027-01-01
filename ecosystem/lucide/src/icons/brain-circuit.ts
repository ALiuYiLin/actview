import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  [
    'path',
    { d: 'M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z' },
  ],
  ['path', { d: 'M9 13a4.5 4.5 0 0 0 3-4' }],
  ['path', { d: 'M6.003 5.125A3 3 0 0 0 6.401 6.5' }],
  ['path', { d: 'M3.477 10.896a4 4 0 0 1 .585-.396' }],
  ['path', { d: 'M6 18a4 4 0 0 1-1.967-.516' }],
  ['path', { d: 'M12 13h4' }],
  ['path', { d: 'M12 18h6a2 2 0 0 1 2 2v1' }],
  ['path', { d: 'M12 8h8' }],
  ['path', { d: 'M16 8V5a2 2 0 0 1 2-2' }],
  ['circle', { cx: '16', cy: '13', r: '.5' }],
  ['circle', { cx: '18', cy: '3', r: '.5' }],
  ['circle', { cx: '20', cy: '21', r: '.5' }],
  ['circle', { cx: '20', cy: '8', r: '.5' }],
];

/**
 * @component @name BrainCircuit
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiA1YTMgMyAwIDEgMC01Ljk5Ny4xMjUgNCA0IDAgMCAwLTIuNTI2IDUuNzcgNCA0IDAgMCAwIC41NTYgNi41ODhBNCA0IDAgMSAwIDEyIDE4WiIgLz4NCiAgPHBhdGggZD0iTTkgMTNhNC41IDQuNSAwIDAgMCAzLTQiIC8+DQogIDxwYXRoIGQ9Ik02LjAwMyA1LjEyNUEzIDMgMCAwIDAgNi40MDEgNi41IiAvPg0KICA8cGF0aCBkPSJNMy40NzcgMTAuODk2YTQgNCAwIDAgMSAuNTg1LS4zOTYiIC8+DQogIDxwYXRoIGQ9Ik02IDE4YTQgNCAwIDAgMS0xLjk2Ny0uNTE2IiAvPg0KICA8cGF0aCBkPSJNMTIgMTNoNCIgLz4NCiAgPHBhdGggZD0iTTEyIDE4aDZhMiAyIDAgMCAxIDIgMnYxIiAvPg0KICA8cGF0aCBkPSJNMTIgOGg4IiAvPg0KICA8cGF0aCBkPSJNMTYgOFY1YTIgMiAwIDAgMSAyLTIiIC8+DQogIDxjaXJjbGUgY3g9IjE2IiBjeT0iMTMiIHI9Ii41IiAvPg0KICA8Y2lyY2xlIGN4PSIxOCIgY3k9IjMiIHI9Ii41IiAvPg0KICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjIxIiByPSIuNSIgLz4NCiAgPGNpcmNsZSBjeD0iMjAiIGN5PSI4IiByPSIuNSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/brain-circuit
 * @see https://lucide.dev/icons/brain-circuit - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BrainCircuit = createLucideIcon('brain-circuit', __iconNode);

export default BrainCircuit;
