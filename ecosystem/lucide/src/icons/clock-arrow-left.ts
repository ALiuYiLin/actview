import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 6v6l1.5.8' }],
  ['path', { d: 'M12.338 21.994a10 10 0 1 1 9.587-8.767' }],
  ['path', { d: 'M14 18h8' }],
  ['path', { d: 'm18 22-4-4 4-4' }],
];

/**
 * @component @name ClockArrowLeft
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiA2djZsMS41LjgiIC8+DQogIDxwYXRoIGQ9Ik0xMi4zMzggMjEuOTk0YTEwIDEwIDAgMSAxIDkuNTg3LTguNzY3IiAvPg0KICA8cGF0aCBkPSJNMTQgMThoOCIgLz4NCiAgPHBhdGggZD0ibTE4IDIyLTQtNCA0LTQiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/clock-arrow-left
 * @see https://lucide.dev/icons/clock-arrow-left - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ClockArrowLeft = createLucideIcon('clock-arrow-left', __iconNode);

export default ClockArrowLeft;
