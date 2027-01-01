import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 7v15' }],
  ['path', { d: 'M2 12a1 1 0 00.58.91l5.093 2.316' }],
  ['path', { d: 'M22 12a1 1 0 01-.59.92l-5.077 2.308' }],
  [
    'path',
    {
      d: 'M8 10.37 2.6 7.91a1 1 0 010-1.831l8.57-3.9a2 2 0 011.66.001l8.59 3.91a1 1 0 010 1.831l-5.392 2.45',
    },
  ],
  ['path', { d: 'm9 19 3 3 3-3' }],
];

/**
 * @component @name LayersArrowDown
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiA3djE1IiAvPg0KICA8cGF0aCBkPSJNMiAxMmExIDEgMCAwMC41OC45MWw1LjA5MyAyLjMxNiIgLz4NCiAgPHBhdGggZD0iTTIyIDEyYTEgMSAwIDAxLS41OS45MmwtNS4wNzcgMi4zMDgiIC8+DQogIDxwYXRoIGQ9Ik04IDEwLjM3IDIuNiA3LjkxYTEgMSAwIDAxMC0xLjgzMWw4LjU3LTMuOWEyIDIgMCAwMTEuNjYuMDAxbDguNTkgMy45MWExIDEgMCAwMTAgMS44MzFsLTUuMzkyIDIuNDUiIC8+DQogIDxwYXRoIGQ9Im05IDE5IDMgMyAzLTMiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/layers-arrow-down
 * @see https://lucide.dev/icons/layers-arrow-down - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const LayersArrowDown = createLucideIcon('layers-arrow-down', __iconNode);

export default LayersArrowDown;
