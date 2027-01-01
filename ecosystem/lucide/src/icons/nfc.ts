import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M6 8.32a7.43 7.43 0 0 1 0 7.36' }],
  ['path', { d: 'M9.46 6.21a11.76 11.76 0 0 1 0 11.58' }],
  ['path', { d: 'M12.91 4.1a15.91 15.91 0 0 1 .01 15.8' }],
  ['path', { d: 'M16.37 2a20.16 20.16 0 0 1 0 20' }],
];

/**
 * @component @name Nfc
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik02IDguMzJhNy40MyA3LjQzIDAgMCAxIDAgNy4zNiIgLz4NCiAgPHBhdGggZD0iTTkuNDYgNi4yMWExMS43NiAxMS43NiAwIDAgMSAwIDExLjU4IiAvPg0KICA8cGF0aCBkPSJNMTIuOTEgNC4xYTE1LjkxIDE1LjkxIDAgMCAxIC4wMSAxNS44IiAvPg0KICA8cGF0aCBkPSJNMTYuMzcgMmEyMC4xNiAyMC4xNiAwIDAgMSAwIDIwIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/nfc
 * @see https://lucide.dev/icons/nfc - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Nfc = createLucideIcon('nfc', __iconNode);

export default Nfc;
