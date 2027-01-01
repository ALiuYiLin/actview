import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['path', { d: 'M16 3h5v5' }],
  ['path', { d: 'M17 21h2a2 2 0 0 0 2-2' }],
  ['path', { d: 'M21 12v3' }],
  ['path', { d: 'm21 3-5 5' }],
  ['path', { d: 'M3 7V5a2 2 0 0 1 2-2' }],
  ['path', { d: 'm5 21 4.144-4.144a1.21 1.21 0 0 1 1.712 0L13 19' }],
  ['path', { d: 'M9 3h3' }],
  ['rect', { x: '3', y: '11', width: '10', height: '10', rx: '1' }],
];

/**
 * @component @name ImageUpscale
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNiAzaDV2NSIgLz4NCiAgPHBhdGggZD0iTTE3IDIxaDJhMiAyIDAgMCAwIDItMiIgLz4NCiAgPHBhdGggZD0iTTIxIDEydjMiIC8+DQogIDxwYXRoIGQ9Im0yMSAzLTUgNSIgLz4NCiAgPHBhdGggZD0iTTMgN1Y1YTIgMiAwIDAgMSAyLTIiIC8+DQogIDxwYXRoIGQ9Im01IDIxIDQuMTQ0LTQuMTQ0YTEuMjEgMS4yMSAwIDAgMSAxLjcxMiAwTDEzIDE5IiAvPg0KICA8cGF0aCBkPSJNOSAzaDMiIC8+DQogIDxyZWN0IHg9IjMiIHk9IjExIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIHJ4PSIxIiAvPg0KPC9zdmc+DQo=) - https://lucide.dev/icons/image-upscale
 * @see https://lucide.dev/icons/image-upscale - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const ImageUpscale = createLucideIcon('image-upscale', __iconNode);

export default ImageUpscale;
