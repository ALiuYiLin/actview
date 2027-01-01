import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M19 21a15 15 0 0 1 0-18' }],
  ['path', { d: 'M20 12H4' }],
  ['path', { d: 'M5 3a15 15 0 0 1 0 18' }],
];

/**
 * @component @name ZodiacPisces
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xOSAyMWExNSAxNSAwIDAgMSAwLTE4IiAvPg0KICA8cGF0aCBkPSJNMjAgMTJINCIgLz4NCiAgPHBhdGggZD0iTTUgM2ExNSAxNSAwIDAgMSAwIDE4IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/zodiac-pisces
 * @see https://lucide.dev/icons/zodiac-pisces - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ZodiacPisces = createLucideIcon('zodiac-pisces', __iconNode);

export default ZodiacPisces;
