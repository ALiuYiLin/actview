import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm16 16-3 3 3 3' }],
  ['path', { d: 'M3 12h14.5a1 1 0 0 1 0 7H13' }],
  ['path', { d: 'M3 19h6' }],
  ['path', { d: 'M3 5h18' }],
];

/**
 * @component @name TextWrap
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xNiAxNi0zIDMgMyAzIiAvPg0KICA8cGF0aCBkPSJNMyAxMmgxNC41YTEgMSAwIDAgMSAwIDdIMTMiIC8+DQogIDxwYXRoIGQ9Ik0zIDE5aDYiIC8+DQogIDxwYXRoIGQ9Ik0zIDVoMTgiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/text-wrap
 * @see https://lucide.dev/icons/text-wrap - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TextWrap = createLucideIcon('text-wrap', __iconNode);

export default TextWrap;
