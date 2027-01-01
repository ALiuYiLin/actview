import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 19v3' }],
  ['path', { d: 'M12 2v3' }],
  ['path', { d: 'M18.89 13.24a7 7 0 0 0-8.13-8.13' }],
  ['path', { d: 'M19 12h3' }],
  ['path', { d: 'M2 12h3' }],
  ['path', { d: 'm2 2 20 20' }],
  ['path', { d: 'M7.05 7.05a7 7 0 0 0 9.9 9.9' }],
];

/**
 * @component @name LocateOff
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxOXYzIiAvPg0KICA8cGF0aCBkPSJNMTIgMnYzIiAvPg0KICA8cGF0aCBkPSJNMTguODkgMTMuMjRhNyA3IDAgMCAwLTguMTMtOC4xMyIgLz4NCiAgPHBhdGggZD0iTTE5IDEyaDMiIC8+DQogIDxwYXRoIGQ9Ik0yIDEyaDMiIC8+DQogIDxwYXRoIGQ9Im0yIDIgMjAgMjAiIC8+DQogIDxwYXRoIGQ9Ik03LjA1IDcuMDVhNyA3IDAgMCAwIDkuOSA5LjkiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/locate-off
 * @see https://lucide.dev/icons/locate-off - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const LocateOff = createLucideIcon('locate-off', __iconNode);

export default LocateOff;
