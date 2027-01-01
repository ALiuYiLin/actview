import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M8 7v7' }],
  ['path', { d: 'M12 7v4' }],
  ['path', { d: 'M16 7v9' }],
  ['path', { d: 'M5 3a2 2 0 0 0-2 2' }],
  ['path', { d: 'M9 3h1' }],
  ['path', { d: 'M14 3h1' }],
  ['path', { d: 'M19 3a2 2 0 0 1 2 2' }],
  ['path', { d: 'M21 9v1' }],
  ['path', { d: 'M21 14v1' }],
  ['path', { d: 'M21 19a2 2 0 0 1-2 2' }],
  ['path', { d: 'M14 21h1' }],
  ['path', { d: 'M9 21h1' }],
  ['path', { d: 'M5 21a2 2 0 0 1-2-2' }],
  ['path', { d: 'M3 14v1' }],
  ['path', { d: 'M3 9v1' }],
];

/**
 * @component @name SquareDashedKanban
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik04IDd2NyIgLz4NCiAgPHBhdGggZD0iTTEyIDd2NCIgLz4NCiAgPHBhdGggZD0iTTE2IDd2OSIgLz4NCiAgPHBhdGggZD0iTTUgM2EyIDIgMCAwIDAtMiAyIiAvPg0KICA8cGF0aCBkPSJNOSAzaDEiIC8+DQogIDxwYXRoIGQ9Ik0xNCAzaDEiIC8+DQogIDxwYXRoIGQ9Ik0xOSAzYTIgMiAwIDAgMSAyIDIiIC8+DQogIDxwYXRoIGQ9Ik0yMSA5djEiIC8+DQogIDxwYXRoIGQ9Ik0yMSAxNHYxIiAvPg0KICA8cGF0aCBkPSJNMjEgMTlhMiAyIDAgMCAxLTIgMiIgLz4NCiAgPHBhdGggZD0iTTE0IDIxaDEiIC8+DQogIDxwYXRoIGQ9Ik05IDIxaDEiIC8+DQogIDxwYXRoIGQ9Ik01IDIxYTIgMiAwIDAgMS0yLTIiIC8+DQogIDxwYXRoIGQ9Ik0zIDE0djEiIC8+DQogIDxwYXRoIGQ9Ik0zIDl2MSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/square-dashed-kanban
 * @see https://lucide.dev/icons/square-dashed-kanban - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const SquareDashedKanban = createLucideIcon('square-dashed-kanban', __iconNode);

export default SquareDashedKanban;
