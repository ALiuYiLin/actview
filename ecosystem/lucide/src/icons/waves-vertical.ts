import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 2q2 2.5 0 5t0 5 0 5 0 5' }],
  ['path', { d: 'M19 2q2 2.5 0 5t0 5 0 5 0 5' }],
  ['path', { d: 'M5 2q2 2.5 0 5t0 5 0 5 0 5' }],
];

/**
 * @component @name WavesVertical
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAycTIgMi41IDAgNXQwIDUgMCA1IDAgNSIgLz4NCiAgPHBhdGggZD0iTTE5IDJxMiAyLjUgMCA1dDAgNSAwIDUgMCA1IiAvPg0KICA8cGF0aCBkPSJNNSAycTIgMi41IDAgNXQwIDUgMCA1IDAgNSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/waves-vertical
 * @see https://lucide.dev/icons/waves-vertical - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const WavesVertical = createLucideIcon('waves-vertical', __iconNode);

export default WavesVertical;
