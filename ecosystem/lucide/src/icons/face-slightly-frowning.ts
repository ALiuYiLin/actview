import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M15 10V9' }],
  ['path', { d: 'M9 10V9' }],
  ['path', { d: 'M9 16a5 5 0 016 0' }],
  ['circle', { cx: '12', cy: '12', r: '10' }],
];

/**
 * @component @name FaceSlightlyFrowning
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNSAxMFY5IiAvPg0KICA8cGF0aCBkPSJNOSAxMFY5IiAvPg0KICA8cGF0aCBkPSJNOSAxNmE1IDUgMCAwMTYgMCIgLz4NCiAgPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/face-slightly-frowning
 * @see https://lucide.dev/icons/face-slightly-frowning - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const FaceSlightlyFrowning = createLucideIcon('face-slightly-frowning', __iconNode);

export default FaceSlightlyFrowning;
