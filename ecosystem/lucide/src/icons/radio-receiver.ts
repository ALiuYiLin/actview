import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M5 16v2' }],
  ['path', { d: 'M19 16v2' }],
  ['rect', { width: '20', height: '8', x: '2', y: '8', rx: '2' }],
  ['path', { d: 'M18 12h.01' }],
];

/**
 * @component @name RadioReceiver
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik01IDE2djIiIC8+DQogIDxwYXRoIGQ9Ik0xOSAxNnYyIiAvPg0KICA8cmVjdCB3aWR0aD0iMjAiIGhlaWdodD0iOCIgeD0iMiIgeT0iOCIgcng9IjIiIC8+DQogIDxwYXRoIGQ9Ik0xOCAxMmguMDEiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/radio-receiver
 * @see https://lucide.dev/icons/radio-receiver - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const RadioReceiver = createLucideIcon('radio-receiver', __iconNode);

export default RadioReceiver;
