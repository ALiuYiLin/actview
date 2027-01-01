import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M8 2v4' }],
  ['path', { d: 'M12 2v4' }],
  ['path', { d: 'M16 2v4' }],
  ['rect', { width: '16', height: '18', x: '4', y: '4', rx: '2' }],
  ['path', { d: 'M8 10h6' }],
  ['path', { d: 'M8 14h8' }],
  ['path', { d: 'M8 18h5' }],
];

/**
 * @component @name NotepadText
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik04IDJ2NCIgLz4NCiAgPHBhdGggZD0iTTEyIDJ2NCIgLz4NCiAgPHBhdGggZD0iTTE2IDJ2NCIgLz4NCiAgPHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjE4IiB4PSI0IiB5PSI0IiByeD0iMiIgLz4NCiAgPHBhdGggZD0iTTggMTBoNiIgLz4NCiAgPHBhdGggZD0iTTggMTRoOCIgLz4NCiAgPHBhdGggZD0iTTggMThoNSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/notepad-text
 * @see https://lucide.dev/icons/notepad-text - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const NotepadText = createLucideIcon('notepad-text', __iconNode);

export default NotepadText;
