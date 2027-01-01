import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M16 4.525v14.948' }],
  ['path', { d: 'M20 3A17 17 0 0 1 4 3' }],
  ['path', { d: 'M4 21a17 17 0 0 1 16 0' }],
  ['path', { d: 'M8 4.525v14.948' }],
];

/**
 * @component @name ZodiacGemini
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNiA0LjUyNXYxNC45NDgiIC8+DQogIDxwYXRoIGQ9Ik0yMCAzQTE3IDE3IDAgMCAxIDQgMyIgLz4NCiAgPHBhdGggZD0iTTQgMjFhMTcgMTcgMCAwIDEgMTYgMCIgLz4NCiAgPHBhdGggZD0iTTggNC41MjV2MTQuOTQ4IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/zodiac-gemini
 * @see https://lucide.dev/icons/zodiac-gemini - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ZodiacGemini = createLucideIcon('zodiac-gemini', __iconNode);

export default ZodiacGemini;
