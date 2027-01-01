import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M11 8c2-3-2-3 0-6' }],
  ['path', { d: 'M15.5 8c2-3-2-3 0-6' }],
  ['path', { d: 'M6 10h.01' }],
  ['path', { d: 'M6 14h.01' }],
  ['path', { d: 'M10 16v-4' }],
  ['path', { d: 'M14 16v-4' }],
  ['path', { d: 'M18 16v-4' }],
  ['path', { d: 'M20 6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3' }],
  ['path', { d: 'M5 20v2' }],
  ['path', { d: 'M19 20v2' }],
];

/**
 * @component @name Heater
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMSA4YzItMy0yLTMgMC02IiAvPg0KICA8cGF0aCBkPSJNMTUuNSA4YzItMy0yLTMgMC02IiAvPg0KICA8cGF0aCBkPSJNNiAxMGguMDEiIC8+DQogIDxwYXRoIGQ9Ik02IDE0aC4wMSIgLz4NCiAgPHBhdGggZD0iTTEwIDE2di00IiAvPg0KICA8cGF0aCBkPSJNMTQgMTZ2LTQiIC8+DQogIDxwYXRoIGQ9Ik0xOCAxNnYtNCIgLz4NCiAgPHBhdGggZD0iTTIwIDZhMiAyIDAgMCAxIDIgMnYxMGEyIDIgMCAwIDEtMiAySDRhMiAyIDAgMCAxLTItMlY4YTIgMiAwIDAgMSAyLTJoMyIgLz4NCiAgPHBhdGggZD0iTTUgMjB2MiIgLz4NCiAgPHBhdGggZD0iTTE5IDIwdjIiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/heater
 * @see https://lucide.dev/icons/heater - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Heater = createLucideIcon('heater', __iconNode);

export default Heater;
