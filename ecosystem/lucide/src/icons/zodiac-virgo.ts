import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M11 5.5a1 1 0 0 1 5 0V16a5 5 0 0 0 5 5' }],
  ['path', { d: 'M16 11.5a1 1 0 0 1 5 0V16a5 5 0 0 1-5 5' }],
  ['path', { d: 'M6 19V6a3 3 0 0 0-3-3h0' }],
  ['path', { d: 'M6 5.5a1 1 0 0 1 5 0V19' }],
];

/**
 * @component @name ZodiacVirgo
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSA1LjVhMSAxIDAgMCAxIDUgMFYxNmE1IDUgMCAwIDAgNSA1IiAvPg0KICA8cGF0aCBkPSJNMTYgMTEuNWExIDEgMCAwIDEgNSAwVjE2YTUgNSAwIDAgMS01IDUiIC8+DQogIDxwYXRoIGQ9Ik02IDE5VjZhMyAzIDAgMCAwLTMtM2gwIiAvPg0KICA8cGF0aCBkPSJNNiA1LjVhMSAxIDAgMCAxIDUgMFYxOSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/zodiac-virgo
 * @see https://lucide.dev/icons/zodiac-virgo - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ZodiacVirgo = createLucideIcon('zodiac-virgo', __iconNode);

export default ZodiacVirgo;
