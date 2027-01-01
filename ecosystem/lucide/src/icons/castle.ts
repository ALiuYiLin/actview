import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 5V3' }],
  ['path', { d: 'M14 5V3' }],
  ['path', { d: 'M15 21v-3a3 3 0 0 0-6 0v3' }],
  ['path', { d: 'M18 3v8' }],
  ['path', { d: 'M18 5H6' }],
  ['path', { d: 'M22 11H2' }],
  ['path', { d: 'M22 9v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9' }],
  ['path', { d: 'M6 3v8' }],
];

/**
 * @component @name Castle
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCA1VjMiIC8+DQogIDxwYXRoIGQ9Ik0xNCA1VjMiIC8+DQogIDxwYXRoIGQ9Ik0xNSAyMXYtM2EzIDMgMCAwIDAtNiAwdjMiIC8+DQogIDxwYXRoIGQ9Ik0xOCAzdjgiIC8+DQogIDxwYXRoIGQ9Ik0xOCA1SDYiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxMUgyIiAvPg0KICA8cGF0aCBkPSJNMjIgOXYxMGEyIDIgMCAwIDEtMiAySDRhMiAyIDAgMCAxLTItMlY5IiAvPg0KICA8cGF0aCBkPSJNNiAzdjgiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/castle
 * @see https://lucide.dev/icons/castle - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Castle = createLucideIcon('castle', __iconNode);

export default Castle;
