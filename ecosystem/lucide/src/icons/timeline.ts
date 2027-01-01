import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M4 12h.01' }],
  ['path', { d: 'M4 16h.01' }],
  ['path', { d: 'M4 20h.01' }],
  ['path', { d: 'M4 4h.01' }],
  ['path', { d: 'M4 8h.01' }],
  [
    'path',
    {
      d: 'M9.414 13.414a2 2 0 0 0 1.414.586H19a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-8.172a2 2 0 0 0-1.414.586L8 12z',
    },
  ],
  [
    'path',
    {
      d: 'M9.414 21.414a2 2 0 0 0 1.414.586H19a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-8.172a2 2 0 0 0-1.414.586L8 20z',
    },
  ],
  [
    'path',
    {
      d: 'M9.414 5.414A2 2 0 0 0 10.828 6H19a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1h-8.172a2 2 0 0 0-1.414.586L8 4z',
    },
  ],
];

/**
 * @component @name Timeline
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik00IDEyaC4wMSIgLz4NCiAgPHBhdGggZD0iTTQgMTZoLjAxIiAvPg0KICA8cGF0aCBkPSJNNCAyMGguMDEiIC8+DQogIDxwYXRoIGQ9Ik00IDRoLjAxIiAvPg0KICA8cGF0aCBkPSJNNCA4aC4wMSIgLz4NCiAgPHBhdGggZD0iTTkuNDE0IDEzLjQxNGEyIDIgMCAwIDAgMS40MTQuNTg2SDE5YTEgMSAwIDAgMCAxLTF2LTJhMSAxIDAgMCAwLTEtMWgtOC4xNzJhMiAyIDAgMCAwLTEuNDE0LjU4Nkw4IDEyeiIgLz4NCiAgPHBhdGggZD0iTTkuNDE0IDIxLjQxNGEyIDIgMCAwIDAgMS40MTQuNTg2SDE5YTEgMSAwIDAgMCAxLTF2LTJhMSAxIDAgMCAwLTEtMWgtOC4xNzJhMiAyIDAgMCAwLTEuNDE0LjU4Nkw4IDIweiIgLz4NCiAgPHBhdGggZD0iTTkuNDE0IDUuNDE0QTIgMiAwIDAgMCAxMC44MjggNkgxOWExIDEgMCAwIDAgMS0xVjNhMSAxIDAgMCAwLTEtMWgtOC4xNzJhMiAyIDAgMCAwLTEuNDE0LjU4Nkw4IDR6IiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/timeline
 * @see https://lucide.dev/icons/timeline - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const Timeline = createLucideIcon('timeline', __iconNode);

export default Timeline;
