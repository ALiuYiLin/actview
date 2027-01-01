import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  ['rect', { width: '18', height: '14', x: '3', y: '3', rx: '2' }],
  ['path', { d: 'M4 21h1' }],
  ['path', { d: 'M9 21h1' }],
  ['path', { d: 'M14 21h1' }],
  ['path', { d: 'M19 21h1' }],
];

/**
 * @component @name GalleryThumbnails
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxNCIgeD0iMyIgeT0iMyIgcng9IjIiIC8+DQogIDxwYXRoIGQ9Ik00IDIxaDEiIC8+DQogIDxwYXRoIGQ9Ik05IDIxaDEiIC8+DQogIDxwYXRoIGQ9Ik0xNCAyMWgxIiAvPg0KICA8cGF0aCBkPSJNMTkgMjFoMSIgLz4NCjwvc3ZnPg0K) - https://lucide.dev/icons/gallery-thumbnails
 * @see https://lucide.dev/icons/gallery-thumbnails - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const GalleryThumbnails = createLucideIcon('gallery-thumbnails', __iconNode);

export default GalleryThumbnails;
