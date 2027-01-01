import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 3v2.341' }],
  ['path', { d: 'M12 17v4' }],
  ['path', { d: 'M14 5v.341' }],
  ['path', { d: 'M18 5v13' }],
  ['path', { d: 'M2 10v3' }],
  ['path', { d: 'M22 10v3' }],
  ['path', { d: 'M6 6v11' }],
  ['path', { d: 'M9 21h6' }],
  ['rect', { width: '4', height: '8', x: '10', y: '9', rx: '2' }],
];

/**
 * @component @name MicAudioLines
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAzdjIuMzQxIiAvPg0KICA8cGF0aCBkPSJNMTIgMTd2NCIgLz4NCiAgPHBhdGggZD0iTTE0IDV2LjM0MSIgLz4NCiAgPHBhdGggZD0iTTE4IDV2MTMiIC8+DQogIDxwYXRoIGQ9Ik0yIDEwdjMiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxMHYzIiAvPg0KICA8cGF0aCBkPSJNNiA2djExIiAvPg0KICA8cGF0aCBkPSJNOSAyMWg2IiAvPg0KICA8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI4IiB4PSIxMCIgeT0iOSIgcng9IjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/mic-audio-lines
 * @see https://lucide.dev/icons/mic-audio-lines - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const MicAudioLines = createLucideIcon('mic-audio-lines', __iconNode);

export default MicAudioLines;
