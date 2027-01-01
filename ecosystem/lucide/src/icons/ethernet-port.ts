import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 8v1' }],
  ['path', { d: 'M14 8v1' }],
  ['path', { d: 'M18 8v1' }],
  [
    'path',
    {
      d: 'M19 17a2 2 0 00-1.765 1.059l-.47.882A2 2 0 0115 20H9a2 2 0 01-1.765-1.059l-.47-.882A2 2 0 005 17H4a2 2 0 01-2-2V6a2 2 0 012-2h16a2 2 0 012 2v9a2 2 0 01-2 2z',
    },
  ],
  ['path', { d: 'M6 8v1' }],
];

/**
 * @component @name EthernetPort
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCA4djEiIC8+DQogIDxwYXRoIGQ9Ik0xNCA4djEiIC8+DQogIDxwYXRoIGQ9Ik0xOCA4djEiIC8+DQogIDxwYXRoIGQ9Ik0xOSAxN2EyIDIgMCAwMC0xLjc2NSAxLjA1OWwtLjQ3Ljg4MkEyIDIgMCAwMTE1IDIwSDlhMiAyIDAgMDEtMS43NjUtMS4wNTlsLS40Ny0uODgyQTIgMiAwIDAwNSAxN0g0YTIgMiAwIDAxLTItMlY2YTIgMiAwIDAxMi0yaDE2YTIgMiAwIDAxMiAydjlhMiAyIDAgMDEtMiAyeiIgLz4NCiAgPHBhdGggZD0iTTYgOHYxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/ethernet-port
 * @see https://lucide.dev/icons/ethernet-port - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const EthernetPort = createLucideIcon('ethernet-port', __iconNode);

export default EthernetPort;
