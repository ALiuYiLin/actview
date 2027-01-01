import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 10v10' }],
  ['path', { d: 'M22 10a1 1 0 01-.59.92l-5.077 2.308' }],
  [
    'path',
    {
      d: 'M22.017 10.005a1 1 0 00-.597-.916l-8.59-3.91a2 2 0 00-1.66.001L2.6 9.08a1 1 0 00-.02 1.831l5.093 2.316',
    },
  ],
  ['path', { d: 'm9 17 3 3 3-3' }],
];

/**
 * @component @name LayerArrowDown
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxMHYxMCIgLz4NCiAgPHBhdGggZD0iTTIyIDEwYTEgMSAwIDAxLS41OS45MmwtNS4wNzcgMi4zMDgiIC8+DQogIDxwYXRoIGQ9Ik0yMi4wMTcgMTAuMDA1YTEgMSAwIDAwLS41OTctLjkxNmwtOC41OS0zLjkxYTIgMiAwIDAwLTEuNjYuMDAxTDIuNiA5LjA4YTEgMSAwIDAwLS4wMiAxLjgzMWw1LjA5MyAyLjMxNiIgLz4NCiAgPHBhdGggZD0ibTkgMTcgMyAzIDMtMyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/layer-arrow-down
 * @see https://lucide.dev/icons/layer-arrow-down - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const LayerArrowDown = createLucideIcon('layer-arrow-down', __iconNode);

export default LayerArrowDown;
