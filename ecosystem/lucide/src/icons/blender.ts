import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  [
    'path',
    {
      d: 'M8 14a2 2 0 0 0-1.963 1.615l-1.018 5.193A1 1 0 0 0 6 22h12a1 1 0 0 0 .981-1.192l-1.018-5.193A2 2 0 0 0 16 14z',
    },
  ],
  ['path', { d: 'm17 2-1 12' }],
  ['path', { d: 'M8.006 14 7 2' }],
  ['path', { d: 'M7.565 8.787A5 5 0 0 0 12 8a5 5 0 0 1 4.56-.75' }],
  ['path', { d: 'M19 2H5a2 2 0 0 0-2 2v5a2 2 0 0 0 .688 1.5' }],
  ['path', { d: 'M12 18h.01' }],
];

/**
 * @component @name Blender
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik04IDE0YTIgMiAwIDAgMC0xLjk2MyAxLjYxNWwtMS4wMTggNS4xOTNBMSAxIDAgMCAwIDYgMjJoMTJhMSAxIDAgMCAwIC45ODEtMS4xOTJsLTEuMDE4LTUuMTkzQTIgMiAwIDAgMCAxNiAxNHoiIC8+DQogIDxwYXRoIGQ9Im0xNyAyLTEgMTIiIC8+DQogIDxwYXRoIGQ9Ik04LjAwNiAxNCA3IDIiIC8+DQogIDxwYXRoIGQ9Ik03LjU2NSA4Ljc4N0E1IDUgMCAwIDAgMTIgOGE1IDUgMCAwIDEgNC41Ni0uNzUiIC8+DQogIDxwYXRoIGQ9Ik0xOSAySDVhMiAyIDAgMCAwLTIgMnY1YTIgMiAwIDAgMCAuNjg4IDEuNSIgLz4NCiAgPHBhdGggZD0iTTEyIDE4aC4wMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/blender
 * @see https://lucide.dev/icons/blender - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Blender = createLucideIcon('blender', __iconNode);

export default Blender;
