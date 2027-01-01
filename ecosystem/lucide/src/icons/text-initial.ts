import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M15 5h6' }],
  ['path', { d: 'M15 12h6' }],
  ['path', { d: 'M3 19h18' }],
  ['path', { d: 'm3 12 3.553-7.724a.5.5 0 0 1 .894 0L11 12' }],
  ['path', { d: 'M3.92 10h6.16' }],
];

/**
 * @component @name TextInitial
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNSA1aDYiIC8+DQogIDxwYXRoIGQ9Ik0xNSAxMmg2IiAvPg0KICA8cGF0aCBkPSJNMyAxOWgxOCIgLz4NCiAgPHBhdGggZD0ibTMgMTIgMy41NTMtNy43MjRhLjUuNSAwIDAgMSAuODk0IDBMMTEgMTIiIC8+DQogIDxwYXRoIGQ9Ik0zLjkyIDEwaDYuMTYiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/text-initial
 * @see https://lucide.dev/icons/text-initial - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TextInitial = createLucideIcon('text-initial', __iconNode);

export default TextInitial;
