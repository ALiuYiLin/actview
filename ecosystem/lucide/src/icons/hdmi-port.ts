import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  [
    'path',
    {
      d: 'M22 9a1 1 0 00-1-1H3a1 1 0 00-1 1v4a1 1 0 001 1h.5a2 2 0 011.6.8l.3.4A2 2 0 007 16h10a2 2 0 001.6-.8l.3-.4a2 2 0 011.6-.8h.5a1 1 0 001-1z',
    },
  ],
  ['path', { d: 'M8 12h8' }],
];

/**
 * @component @name HdmiPort
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0yMiA5YTEgMSAwIDAwLTEtMUgzYTEgMSAwIDAwLTEgMXY0YTEgMSAwIDAwMSAxaC41YTIgMiAwIDAxMS42LjhsLjMuNEEyIDIgMCAwMDcgMTZoMTBhMiAyIDAgMDAxLjYtLjhsLjMtLjRhMiAyIDAgMDExLjYtLjhoLjVhMSAxIDAgMDAxLTF6IiAvPg0KICA8cGF0aCBkPSJNOCAxMmg4IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/hdmi-port
 * @see https://lucide.dev/icons/hdmi-port - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const HdmiPort = createLucideIcon('hdmi-port', __iconNode);

export default HdmiPort;
