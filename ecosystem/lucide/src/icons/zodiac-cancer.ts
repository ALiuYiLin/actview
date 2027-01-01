import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M21 14.5A9 6.5 0 0 1 5.5 19' }],
  ['path', { d: 'M3 9.5A9 6.5 0 0 1 18.5 5' }],
  ['circle', { cx: '17.5', cy: '14.5', r: '3.5' }],
  ['circle', { cx: '6.5', cy: '9.5', r: '3.5' }],
];

/**
 * @component @name ZodiacCancer
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yMSAxNC41QTkgNi41IDAgMCAxIDUuNSAxOSIgLz4NCiAgPHBhdGggZD0iTTMgOS41QTkgNi41IDAgMCAxIDE4LjUgNSIgLz4NCiAgPGNpcmNsZSBjeD0iMTcuNSIgY3k9IjE0LjUiIHI9IjMuNSIgLz4NCiAgPGNpcmNsZSBjeD0iNi41IiBjeT0iOS41IiByPSIzLjUiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/zodiac-cancer
 * @see https://lucide.dev/icons/zodiac-cancer - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ZodiacCancer = createLucideIcon('zodiac-cancer', __iconNode);

export default ZodiacCancer;
