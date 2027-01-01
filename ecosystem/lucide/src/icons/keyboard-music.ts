import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '20', height: '16', x: '2', y: '4', rx: '2' }],
  ['path', { d: 'M6 8h4' }],
  ['path', { d: 'M14 8h.01' }],
  ['path', { d: 'M18 8h.01' }],
  ['path', { d: 'M2 12h20' }],
  ['path', { d: 'M6 12v4' }],
  ['path', { d: 'M10 12v4' }],
  ['path', { d: 'M14 12v4' }],
  ['path', { d: 'M18 12v4' }],
];

/**
 * @component @name KeyboardMusic
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIxNiIgeD0iMiIgeT0iNCIgcng9IjIiIC8+DQogIDxwYXRoIGQ9Ik02IDhoNCIgLz4NCiAgPHBhdGggZD0iTTE0IDhoLjAxIiAvPg0KICA8cGF0aCBkPSJNMTggOGguMDEiIC8+DQogIDxwYXRoIGQ9Ik0yIDEyaDIwIiAvPg0KICA8cGF0aCBkPSJNNiAxMnY0IiAvPg0KICA8cGF0aCBkPSJNMTAgMTJ2NCIgLz4NCiAgPHBhdGggZD0iTTE0IDEydjQiIC8+DQogIDxwYXRoIGQ9Ik0xOCAxMnY0IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/keyboard-music
 * @see https://lucide.dev/icons/keyboard-music - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const KeyboardMusic = createLucideIcon('keyboard-music', __iconNode);

export default KeyboardMusic;
