import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 19V5.5a1 1 0 0 1 5 0V17a2 2 0 0 0 2 2h5l-3-3' }],
  ['path', { d: 'm22 19-3 3' }],
  ['path', { d: 'M5 19V5.5a1 1 0 0 1 5 0' }],
  ['path', { d: 'M5 5.5A2.5 2.5 0 0 0 2.5 3' }],
];

/**
 * @component @name ZodiacScorpio
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAxOVY1LjVhMSAxIDAgMCAxIDUgMFYxN2EyIDIgMCAwIDAgMiAyaDVsLTMtMyIgLz4NCiAgPHBhdGggZD0ibTIyIDE5LTMgMyIgLz4NCiAgPHBhdGggZD0iTTUgMTlWNS41YTEgMSAwIDAgMSA1IDAiIC8+DQogIDxwYXRoIGQ9Ik01IDUuNUEyLjUgMi41IDAgMCAwIDIuNSAzIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/zodiac-scorpio
 * @see https://lucide.dev/icons/zodiac-scorpio - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ZodiacScorpio = createLucideIcon('zodiac-scorpio', __iconNode);

export default ZodiacScorpio;
