import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M5.5 20H8' }],
  ['path', { d: 'M17 9h.01' }],
  ['rect', { width: '10', height: '16', x: '12', y: '4', rx: '2' }],
  ['path', { d: 'M8 6H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4' }],
  ['circle', { cx: '17', cy: '15', r: '1' }],
];

/**
 * @component @name MonitorSpeaker
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik01LjUgMjBIOCIgLz4NCiAgPHBhdGggZD0iTTE3IDloLjAxIiAvPg0KICA8cmVjdCB3aWR0aD0iMTAiIGhlaWdodD0iMTYiIHg9IjEyIiB5PSI0IiByeD0iMiIgLz4NCiAgPHBhdGggZD0iTTggNkg0YTIgMiAwIDAgMC0yIDJ2NmEyIDIgMCAwIDAgMiAyaDQiIC8+DQogIDxjaXJjbGUgY3g9IjE3IiBjeT0iMTUiIHI9IjEiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/monitor-speaker
 * @see https://lucide.dev/icons/monitor-speaker - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const MonitorSpeaker = createLucideIcon('monitor-speaker', __iconNode);

export default MonitorSpeaker;
