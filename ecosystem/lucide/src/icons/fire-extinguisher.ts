import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M15 6.5V3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.5' }],
  ['path', { d: 'M9 18h8' }],
  ['path', { d: 'M18 3h-3' }],
  ['path', { d: 'M11 3a6 6 0 0 0-6 6v11' }],
  ['path', { d: 'M5 13h4' }],
  ['path', { d: 'M17 10a4 4 0 0 0-8 0v10a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2Z' }],
];

/**
 * @component @name FireExtinguisher
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNSA2LjVWM2ExIDEgMCAwIDAtMS0xaC0yYTEgMSAwIDAgMC0xIDF2My41IiAvPg0KICA8cGF0aCBkPSJNOSAxOGg4IiAvPg0KICA8cGF0aCBkPSJNMTggM2gtMyIgLz4NCiAgPHBhdGggZD0iTTExIDNhNiA2IDAgMCAwLTYgNnYxMSIgLz4NCiAgPHBhdGggZD0iTTUgMTNoNCIgLz4NCiAgPHBhdGggZD0iTTE3IDEwYTQgNCAwIDAgMC04IDB2MTBhMiAyIDAgMCAwIDIgMmg0YTIgMiAwIDAgMCAyLTJaIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/fire-extinguisher
 * @see https://lucide.dev/icons/fire-extinguisher - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const FireExtinguisher = createLucideIcon('fire-extinguisher', __iconNode);

export default FireExtinguisher;
