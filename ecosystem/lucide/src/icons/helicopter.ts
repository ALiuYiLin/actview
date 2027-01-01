import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M11 17v4' }],
  ['path', { d: 'M14 3v8a2 2 0 0 0 2 2h5.865' }],
  ['path', { d: 'M17 17v4' }],
  ['path', { d: 'M18 17a4 4 0 0 0 4-4 8 6 0 0 0-8-6 6 5 0 0 0-6 5v3a2 2 0 0 0 2 2z' }],
  ['path', { d: 'M2 10v5' }],
  ['path', { d: 'M6 3h16' }],
  ['path', { d: 'M7 21h14' }],
  ['path', { d: 'M8 13H2' }],
];

/**
 * @component @name Helicopter
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSAxN3Y0IiAvPg0KICA8cGF0aCBkPSJNMTQgM3Y4YTIgMiAwIDAgMCAyIDJoNS44NjUiIC8+DQogIDxwYXRoIGQ9Ik0xNyAxN3Y0IiAvPg0KICA8cGF0aCBkPSJNMTggMTdhNCA0IDAgMCAwIDQtNCA4IDYgMCAwIDAtOC02IDYgNSAwIDAgMC02IDV2M2EyIDIgMCAwIDAgMiAyeiIgLz4NCiAgPHBhdGggZD0iTTIgMTB2NSIgLz4NCiAgPHBhdGggZD0iTTYgM2gxNiIgLz4NCiAgPHBhdGggZD0iTTcgMjFoMTQiIC8+DQogIDxwYXRoIGQ9Ik04IDEzSDIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/helicopter
 * @see https://lucide.dev/icons/helicopter - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Helicopter = createLucideIcon('helicopter', __iconNode);

export default Helicopter;
