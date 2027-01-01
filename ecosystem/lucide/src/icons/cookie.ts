import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5' }],
  ['path', { d: 'M8.5 8.5v.01' }],
  ['path', { d: 'M16 15.5v.01' }],
  ['path', { d: 'M12 12v.01' }],
  ['path', { d: 'M11 17v.01' }],
  ['path', { d: 'M7 14v.01' }],
];

/**
 * @component @name Cookie
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAyYTEwIDEwIDAgMSAwIDEwIDEwIDQgNCAwIDAgMS01LTUgNCA0IDAgMCAxLTUtNSIgLz4NCiAgPHBhdGggZD0iTTguNSA4LjV2LjAxIiAvPg0KICA8cGF0aCBkPSJNMTYgMTUuNXYuMDEiIC8+DQogIDxwYXRoIGQ9Ik0xMiAxMnYuMDEiIC8+DQogIDxwYXRoIGQ9Ik0xMSAxN3YuMDEiIC8+DQogIDxwYXRoIGQ9Ik03IDE0di4wMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/cookie
 * @see https://lucide.dev/icons/cookie - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Cookie = createLucideIcon('cookie', __iconNode);

export default Cookie;
