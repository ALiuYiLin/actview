import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 12V9a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3' }],
  ['path', { d: 'M16 20v-3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3' }],
  ['path', { d: 'M20 22V2' }],
  ['path', { d: 'M4 12h16' }],
  ['path', { d: 'M4 20h16' }],
  ['path', { d: 'M4 2v20' }],
  ['path', { d: 'M4 4h16' }],
];

/**
 * @component @name ShelvingUnit
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxMlY5YTEgMSAwIDAgMC0xLTFIOWExIDEgMCAwIDAtMSAxdjMiIC8+DQogIDxwYXRoIGQ9Ik0xNiAyMHYtM2ExIDEgMCAwIDAtMS0xaC0yYTEgMSAwIDAgMC0xIDF2MyIgLz4NCiAgPHBhdGggZD0iTTIwIDIyVjIiIC8+DQogIDxwYXRoIGQ9Ik00IDEyaDE2IiAvPg0KICA8cGF0aCBkPSJNNCAyMGgxNiIgLz4NCiAgPHBhdGggZD0iTTQgMnYyMCIgLz4NCiAgPHBhdGggZD0iTTQgNGgxNiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/shelving-unit
 * @see https://lucide.dev/icons/shelving-unit - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ShelvingUnit = createLucideIcon('shelving-unit', __iconNode);

export default ShelvingUnit;
