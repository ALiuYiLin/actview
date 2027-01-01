import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M8 2v4' }],
  ['path', { d: 'M12 2v4' }],
  ['path', { d: 'M16 2v4' }],
  ['path', { d: 'M16 4h2a2 2 0 0 1 2 2v2' }],
  ['path', { d: 'M20 12v2' }],
  ['path', { d: 'M20 18v2a2 2 0 0 1-2 2h-1' }],
  ['path', { d: 'M13 22h-2' }],
  ['path', { d: 'M7 22H6a2 2 0 0 1-2-2v-2' }],
  ['path', { d: 'M4 14v-2' }],
  ['path', { d: 'M4 8V6a2 2 0 0 1 2-2h2' }],
  ['path', { d: 'M8 10h6' }],
  ['path', { d: 'M8 14h8' }],
  ['path', { d: 'M8 18h5' }],
];

/**
 * @component @name NotepadTextDashed
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik04IDJ2NCIgLz4NCiAgPHBhdGggZD0iTTEyIDJ2NCIgLz4NCiAgPHBhdGggZD0iTTE2IDJ2NCIgLz4NCiAgPHBhdGggZD0iTTE2IDRoMmEyIDIgMCAwIDEgMiAydjIiIC8+DQogIDxwYXRoIGQ9Ik0yMCAxMnYyIiAvPg0KICA8cGF0aCBkPSJNMjAgMTh2MmEyIDIgMCAwIDEtMiAyaC0xIiAvPg0KICA8cGF0aCBkPSJNMTMgMjJoLTIiIC8+DQogIDxwYXRoIGQ9Ik03IDIySDZhMiAyIDAgMCAxLTItMnYtMiIgLz4NCiAgPHBhdGggZD0iTTQgMTR2LTIiIC8+DQogIDxwYXRoIGQ9Ik00IDhWNmEyIDIgMCAwIDEgMi0yaDIiIC8+DQogIDxwYXRoIGQ9Ik04IDEwaDYiIC8+DQogIDxwYXRoIGQ9Ik04IDE0aDgiIC8+DQogIDxwYXRoIGQ9Ik04IDE4aDUiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/notepad-text-dashed
 * @see https://lucide.dev/icons/notepad-text-dashed - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const NotepadTextDashed = createLucideIcon('notepad-text-dashed', __iconNode);

export default NotepadTextDashed;
