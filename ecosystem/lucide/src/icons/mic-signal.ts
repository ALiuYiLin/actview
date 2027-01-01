import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M12 17v4' }],
  ['path', { d: 'M18 11a6 6 0 00-3-5.197' }],
  ['path', { d: 'M2 11a10 10 0 015-8.662' }],
  ['path', { d: 'M22 11a10 10 0 00-5-8.662' }],
  ['path', { d: 'M6 11a6 6 0 013-5.197' }],
  ['path', { d: 'M9 21h6' }],
  ['rect', { x: '10', y: '9', width: '4', height: '8', rx: '2' }],
];

/**
 * @component @name MicSignal
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMiAxN3Y0IiAvPg0KICA8cGF0aCBkPSJNMTggMTFhNiA2IDAgMDAtMy01LjE5NyIgLz4NCiAgPHBhdGggZD0iTTIgMTFhMTAgMTAgMCAwMTUtOC42NjIiIC8+DQogIDxwYXRoIGQ9Ik0yMiAxMWExMCAxMCAwIDAwLTUtOC42NjIiIC8+DQogIDxwYXRoIGQ9Ik02IDExYTYgNiAwIDAxMy01LjE5NyIgLz4NCiAgPHBhdGggZD0iTTkgMjFoNiIgLz4NCiAgPHJlY3QgeD0iMTAiIHk9IjkiIHdpZHRoPSI0IiBoZWlnaHQ9IjgiIHJ4PSIyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/mic-signal
 * @see https://lucide.dev/icons/mic-signal - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const MicSignal = createLucideIcon('mic-signal', __iconNode);

export default MicSignal;
