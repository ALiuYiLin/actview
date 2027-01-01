import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '10', cy: '7', r: '1' }],
  ['circle', { cx: '4', cy: '20', r: '1' }],
  ['path', { d: 'M4.7 19.3 19 5' }],
  ['path', { d: 'm21 3-3 1 2 2Z' }],
  ['path', { d: 'M9.26 7.68 5 12l2 5' }],
  ['path', { d: 'm10 14 5 2 3.5-3.5' }],
  ['path', { d: 'm18 12 1-1 1 1-1 1Z' }],
];

/**
 * @component @name Usb
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEwIiBjeT0iNyIgcj0iMSIgLz4NCiAgPGNpcmNsZSBjeD0iNCIgY3k9IjIwIiByPSIxIiAvPg0KICA8cGF0aCBkPSJNNC43IDE5LjMgMTkgNSIgLz4NCiAgPHBhdGggZD0ibTIxIDMtMyAxIDIgMloiIC8+DQogIDxwYXRoIGQ9Ik05LjI2IDcuNjggNSAxMmwyIDUiIC8+DQogIDxwYXRoIGQ9Im0xMCAxNCA1IDIgMy41LTMuNSIgLz4NCiAgPHBhdGggZD0ibTE4IDEyIDEtMSAxIDEtMSAxWiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/usb
 * @see https://lucide.dev/icons/usb - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Usb = createLucideIcon('usb', __iconNode);

export default Usb;
