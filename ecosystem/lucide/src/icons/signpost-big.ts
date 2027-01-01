import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 9H4L2 7l2-2h6' }],
  ['path', { d: 'M14 5h6l2 2-2 2h-6' }],
  ['path', { d: 'M10 22V4a2 2 0 1 1 4 0v18' }],
  ['path', { d: 'M8 22h8' }],
];

/**
 * @component @name SignpostBig
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCA5SDRMMiA3bDItMmg2IiAvPg0KICA8cGF0aCBkPSJNMTQgNWg2bDIgMi0yIDJoLTYiIC8+DQogIDxwYXRoIGQ9Ik0xMCAyMlY0YTIgMiAwIDEgMSA0IDB2MTgiIC8+DQogIDxwYXRoIGQ9Ik04IDIyaDgiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/signpost-big
 * @see https://lucide.dev/icons/signpost-big - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SignpostBig = createLucideIcon('signpost-big', __iconNode);

export default SignpostBig;
