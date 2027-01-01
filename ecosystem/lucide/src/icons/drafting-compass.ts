import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'm12.99 6.74 1.93 3.44' }],
  ['path', { d: 'M19.136 12a10 10 0 0 1-14.271 0' }],
  ['path', { d: 'm21 21-2.16-3.84' }],
  ['path', { d: 'm3 21 8.02-14.26' }],
  ['circle', { cx: '12', cy: '5', r: '2' }],
];

/**
 * @component @name DraftingCompass
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Im0xMi45OSA2Ljc0IDEuOTMgMy40NCIgLz4NCiAgPHBhdGggZD0iTTE5LjEzNiAxMmExMCAxMCAwIDAgMS0xNC4yNzEgMCIgLz4NCiAgPHBhdGggZD0ibTIxIDIxLTIuMTYtMy44NCIgLz4NCiAgPHBhdGggZD0ibTMgMjEgOC4wMi0xNC4yNiIgLz4NCiAgPGNpcmNsZSBjeD0iMTIiIGN5PSI1IiByPSIyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/drafting-compass
 * @see https://lucide.dev/icons/drafting-compass - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const DraftingCompass = createLucideIcon('drafting-compass', __iconNode);

export default DraftingCompass;
