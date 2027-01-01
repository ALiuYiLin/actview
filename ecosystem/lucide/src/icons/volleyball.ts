import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M11 7a16 16 20 0 1 10.98 4.362' }],
  ['path', { d: 'M12 12a13 13 0 0 1-8.66 5' }],
  ['path', { d: 'M16.83 13.634a16 16 0 0 1-9.267 7.328' }],
  ['path', { d: 'M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10' }],
  ['path', { d: 'M8.17 15.366a16 16 0 0 1-1.713-11.69' }],
  ['circle', { cx: '12', cy: '12', r: '10' }],
];

/**
 * @component @name Volleyball
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSA3YTE2IDE2IDIwIDAgMSAxMC45OCA0LjM2MiIgLz4NCiAgPHBhdGggZD0iTTEyIDEyYTEzIDEzIDAgMCAxLTguNjYgNSIgLz4NCiAgPHBhdGggZD0iTTE2LjgzIDEzLjYzNGExNiAxNiAwIDAgMS05LjI2NyA3LjMyOCIgLz4NCiAgPHBhdGggZD0iTTIwLjY2IDE3QTEzIDEzIDAgMCAwIDEyIDEyYTEzIDEzIDAgMCAxIDAtMTAiIC8+DQogIDxwYXRoIGQ9Ik04LjE3IDE1LjM2NmExNiAxNiAwIDAgMS0xLjcxMy0xMS42OSIgLz4NCiAgPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/volleyball
 * @see https://lucide.dev/icons/volleyball - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Volleyball = createLucideIcon('volleyball', __iconNode);

export default Volleyball;
