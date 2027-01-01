import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M9 5v4' }],
  ['rect', { width: '4', height: '6', x: '7', y: '9', rx: '1' }],
  ['path', { d: 'M9 15v2' }],
  ['path', { d: 'M17 3v2' }],
  ['rect', { width: '4', height: '8', x: '15', y: '5', rx: '1' }],
  ['path', { d: 'M17 13v3' }],
  ['path', { d: 'M3 3v16a2 2 0 0 0 2 2h16' }],
];

/**
 * @component @name ChartCandlestick
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik05IDV2NCIgLz4NCiAgPHJlY3Qgd2lkdGg9IjQiIGhlaWdodD0iNiIgeD0iNyIgeT0iOSIgcng9IjEiIC8+DQogIDxwYXRoIGQ9Ik05IDE1djIiIC8+DQogIDxwYXRoIGQ9Ik0xNyAzdjIiIC8+DQogIDxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjgiIHg9IjE1IiB5PSI1IiByeD0iMSIgLz4NCiAgPHBhdGggZD0iTTE3IDEzdjMiIC8+DQogIDxwYXRoIGQ9Ik0zIDN2MTZhMiAyIDAgMCAwIDIgMmgxNiIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/chart-candlestick
 * @see https://lucide.dev/icons/chart-candlestick - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ChartCandlestick = createLucideIcon('chart-candlestick', __iconNode);

export default ChartCandlestick;
