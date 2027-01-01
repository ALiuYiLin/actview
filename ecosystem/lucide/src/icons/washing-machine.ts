import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M3 6h3' }],
  ['path', { d: 'M17 6h.01' }],
  ['rect', { width: '18', height: '20', x: '3', y: '2', rx: '2' }],
  ['circle', { cx: '12', cy: '13', r: '5' }],
  ['path', { d: 'M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5' }],
];

/**
 * @component @name WashingMachine
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0zIDZoMyIgLz4NCiAgPHBhdGggZD0iTTE3IDZoLjAxIiAvPg0KICA8cmVjdCB3aWR0aD0iMTgiIGhlaWdodD0iMjAiIHg9IjMiIHk9IjIiIHJ4PSIyIiAvPg0KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjEzIiByPSI1IiAvPg0KICA8cGF0aCBkPSJNMTIgMThhMi41IDIuNSAwIDAgMCAwLTUgMi41IDIuNSAwIDAgMSAwLTUiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/washing-machine
 * @see https://lucide.dev/icons/washing-machine - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const WashingMachine = createLucideIcon('washing-machine', __iconNode);

export default WashingMachine;
