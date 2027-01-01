import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '3' }],
  [
    'path',
    {
      d: 'M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5',
    },
  ],
  ['path', { d: 'M12 7.5V9' }],
  ['path', { d: 'M7.5 12H9' }],
  ['path', { d: 'M16.5 12H15' }],
  ['path', { d: 'M12 16.5V15' }],
  ['path', { d: 'm8 8 1.88 1.88' }],
  ['path', { d: 'M14.12 9.88 16 8' }],
  ['path', { d: 'm8 16 1.88-1.88' }],
  ['path', { d: 'M14.12 14.12 16 16' }],
];

/**
 * @component @name Flower
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjMiIC8+DQogIDxwYXRoIGQ9Ik0xMiAxNi41QTQuNSA0LjUgMCAxIDEgNy41IDEyIDQuNSA0LjUgMCAxIDEgMTIgNy41YTQuNSA0LjUgMCAxIDEgNC41IDQuNSA0LjUgNC41IDAgMSAxLTQuNSA0LjUiIC8+DQogIDxwYXRoIGQ9Ik0xMiA3LjVWOSIgLz4NCiAgPHBhdGggZD0iTTcuNSAxMkg5IiAvPg0KICA8cGF0aCBkPSJNMTYuNSAxMkgxNSIgLz4NCiAgPHBhdGggZD0iTTEyIDE2LjVWMTUiIC8+DQogIDxwYXRoIGQ9Im04IDggMS44OCAxLjg4IiAvPg0KICA8cGF0aCBkPSJNMTQuMTIgOS44OCAxNiA4IiAvPg0KICA8cGF0aCBkPSJtOCAxNiAxLjg4LTEuODgiIC8+DQogIDxwYXRoIGQ9Ik0xNC4xMiAxNC4xMiAxNiAxNiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/flower
 * @see https://lucide.dev/icons/flower - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Flower = createLucideIcon('flower', __iconNode);

export default Flower;
