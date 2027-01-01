import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5' }],
  ['path', { d: 'M14 6a6 6 0 0 1 6 6v3' }],
  ['path', { d: 'M4 15v-3a6 6 0 0 1 6-6' }],
  ['rect', { x: '2', y: '15', width: '20', height: '4', rx: '1' }],
];

/**
 * @component @name HardHat
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAxMFY1YTEgMSAwIDAgMSAxLTFoMmExIDEgMCAwIDEgMSAxdjUiIC8+DQogIDxwYXRoIGQ9Ik0xNCA2YTYgNiAwIDAgMSA2IDZ2MyIgLz4NCiAgPHBhdGggZD0iTTQgMTV2LTNhNiA2IDAgMCAxIDYtNiIgLz4NCiAgPHJlY3QgeD0iMiIgeT0iMTUiIHdpZHRoPSIyMCIgaGVpZ2h0PSI0IiByeD0iMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/hard-hat
 * @see https://lucide.dev/icons/hard-hat - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const HardHat = createLucideIcon('hard-hat', __iconNode);

export default HardHat;
