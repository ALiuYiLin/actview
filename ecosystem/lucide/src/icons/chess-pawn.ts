import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z' }],
  ['path', { d: 'm14.5 10 1.5 8' }],
  ['path', { d: 'M7 10h10' }],
  ['path', { d: 'm8 18 1.5-8' }],
  ['circle', { cx: '12', cy: '6', r: '4' }],
];

/**
 * @component @name ChessPawn
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik01IDIwYTIgMiAwIDAgMSAyLTJoMTBhMiAyIDAgMCAxIDIgMnYxYTEgMSAwIDAgMS0xIDFINmExIDEgMCAwIDEtMS0xeiIgLz4NCiAgPHBhdGggZD0ibTE0LjUgMTAgMS41IDgiIC8+DQogIDxwYXRoIGQ9Ik03IDEwaDEwIiAvPg0KICA8cGF0aCBkPSJtOCAxOCAxLjUtOCIgLz4NCiAgPGNpcmNsZSBjeD0iMTIiIGN5PSI2IiByPSI0IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/chess-pawn
 * @see https://lucide.dev/icons/chess-pawn - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ChessPawn = createLucideIcon('chess-pawn', __iconNode);

export default ChessPawn;
