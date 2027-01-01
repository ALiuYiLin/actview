import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M 20 4 A2 2 0 0 1 22 6' }],
  ['path', { d: 'M 22 6 L 22 16.41' }],
  ['path', { d: 'M 7 16 L 16 16' }],
  ['path', { d: 'M 9.69 4 L 20 4' }],
  ['path', { d: 'M14 8h.01' }],
  ['path', { d: 'M18 8h.01' }],
  ['path', { d: 'm2 2 20 20' }],
  ['path', { d: 'M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2' }],
  ['path', { d: 'M6 8h.01' }],
  ['path', { d: 'M8 12h.01' }],
];

/**
 * @component @name KeyboardOff
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0gMjAgNCBBMiAyIDAgMCAxIDIyIDYiIC8+DQogIDxwYXRoIGQ9Ik0gMjIgNiBMIDIyIDE2LjQxIiAvPg0KICA8cGF0aCBkPSJNIDcgMTYgTCAxNiAxNiIgLz4NCiAgPHBhdGggZD0iTSA5LjY5IDQgTCAyMCA0IiAvPg0KICA8cGF0aCBkPSJNMTQgOGguMDEiIC8+DQogIDxwYXRoIGQ9Ik0xOCA4aC4wMSIgLz4NCiAgPHBhdGggZD0ibTIgMiAyMCAyMCIgLz4NCiAgPHBhdGggZD0iTTIwIDIwSDRhMiAyIDAgMCAxLTItMlY2YTIgMiAwIDAgMSAyLTIiIC8+DQogIDxwYXRoIGQ9Ik02IDhoLjAxIiAvPg0KICA8cGF0aCBkPSJNOCAxMmguMDEiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/keyboard-off
 * @see https://lucide.dev/icons/keyboard-off - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const KeyboardOff = createLucideIcon('keyboard-off', __iconNode);

export default KeyboardOff;
