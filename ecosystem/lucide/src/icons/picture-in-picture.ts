import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M2 10h6V4' }],
  ['path', { d: 'm2 4 6 6' }],
  ['path', { d: 'M21 10V7a2 2 0 0 0-2-2h-7' }],
  ['path', { d: 'M3 14v2a2 2 0 0 0 2 2h3' }],
  ['rect', { x: '12', y: '14', width: '10', height: '7', rx: '1' }],
];

/**
 * @component @name PictureInPicture
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yIDEwaDZWNCIgLz4NCiAgPHBhdGggZD0ibTIgNCA2IDYiIC8+DQogIDxwYXRoIGQ9Ik0yMSAxMFY3YTIgMiAwIDAgMC0yLTJoLTciIC8+DQogIDxwYXRoIGQ9Ik0zIDE0djJhMiAyIDAgMCAwIDIgMmgzIiAvPg0KICA8cmVjdCB4PSIxMiIgeT0iMTQiIHdpZHRoPSIxMCIgaGVpZ2h0PSI3IiByeD0iMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/picture-in-picture
 * @see https://lucide.dev/icons/picture-in-picture - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const PictureInPicture = createLucideIcon('picture-in-picture', __iconNode);

export default PictureInPicture;
