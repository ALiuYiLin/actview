import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M10 20v2' }],
  ['path', { d: 'M14 20v2' }],
  ['path', { d: 'M18 20v2' }],
  ['path', { d: 'M21 20H3' }],
  ['path', { d: 'M6 20v2' }],
  ['path', { d: 'M8 16V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v12' }],
  ['rect', { x: '4', y: '6', width: '16', height: '10', rx: '2' }],
];

/**
 * @component @name BriefcaseConveyorBelt
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xMCAyMHYyIiAvPg0KICA8cGF0aCBkPSJNMTQgMjB2MiIgLz4NCiAgPHBhdGggZD0iTTE4IDIwdjIiIC8+DQogIDxwYXRoIGQ9Ik0yMSAyMEgzIiAvPg0KICA8cGF0aCBkPSJNNiAyMHYyIiAvPg0KICA8cGF0aCBkPSJNOCAxNlY0YTIgMiAwIDAgMSAyLTJoNGEyIDIgMCAwIDEgMiAydjEyIiAvPg0KICA8cmVjdCB4PSI0IiB5PSI2IiB3aWR0aD0iMTYiIGhlaWdodD0iMTAiIHJ4PSIyIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/briefcase-conveyor-belt
 * @see https://lucide.dev/icons/briefcase-conveyor-belt - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BriefcaseConveyorBelt = createLucideIcon('briefcase-conveyor-belt', __iconNode);

export default BriefcaseConveyorBelt;
