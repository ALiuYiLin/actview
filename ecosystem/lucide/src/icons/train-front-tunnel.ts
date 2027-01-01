import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M2 22V12a10 10 0 1 1 20 0v10' }],
  ['path', { d: 'M15 6.8v1.4a3 2.8 0 1 1-6 0V6.8' }],
  ['path', { d: 'M10 15h.01' }],
  ['path', { d: 'M14 15h.01' }],
  ['path', { d: 'M10 19a4 4 0 0 1-4-4v-3a6 6 0 1 1 12 0v3a4 4 0 0 1-4 4Z' }],
  ['path', { d: 'm9 19-2 3' }],
  ['path', { d: 'm15 19 2 3' }],
];

/**
 * @component @name TrainFrontTunnel
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yIDIyVjEyYTEwIDEwIDAgMSAxIDIwIDB2MTAiIC8+DQogIDxwYXRoIGQ9Ik0xNSA2Ljh2MS40YTMgMi44IDAgMSAxLTYgMFY2LjgiIC8+DQogIDxwYXRoIGQ9Ik0xMCAxNWguMDEiIC8+DQogIDxwYXRoIGQ9Ik0xNCAxNWguMDEiIC8+DQogIDxwYXRoIGQ9Ik0xMCAxOWE0IDQgMCAwIDEtNC00di0zYTYgNiAwIDEgMSAxMiAwdjNhNCA0IDAgMCAxLTQgNFoiIC8+DQogIDxwYXRoIGQ9Im05IDE5LTIgMyIgLz4NCiAgPHBhdGggZD0ibTE1IDE5IDIgMyIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/train-front-tunnel
 * @see https://lucide.dev/icons/train-front-tunnel - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const TrainFrontTunnel = createLucideIcon('train-front-tunnel', __iconNode);

export default TrainFrontTunnel;
