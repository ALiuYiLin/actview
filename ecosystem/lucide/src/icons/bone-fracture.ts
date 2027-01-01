import createLucideIcon from '../createLucideIcon';
import type { IconNode } from '../types';

export const __iconNode: IconNode = [
  [
    'path',
    {
      d: 'M14 4.5a1 1 0 0 1 5 0 .5.5 0 0 0 .5.5 1 1 0 0 1 0 5c-.81 0-1.8-.7-2.5 0l-1.958 1.957a.15.15 0 0 1-.252-.072l-.493-2.07a.15.15 0 0 0-.111-.112l-2.072-.494a.15.15 0 0 1-.072-.252L14 7c.7-.7 0-1.69 0-2.5',
    },
  ],
  ['path', { d: 'm16 20-1-2' }],
  ['path', { d: 'm20 16-2-1' }],
  ['path', { d: 'm4 8 2 1' }],
  ['path', { d: 'm8 4 1 2' }],
  [
    'path',
    {
      d: 'M9.698 14.19a.15.15 0 0 0 .112.112l2.074.489a.15.15 0 0 1 .072.252L10 17c-.7.7 0 1.69 0 2.5a1 1 0 0 1-5 0 .495.495 0 0 0-.5-.5 1 1 0 0 1 0-5c.81 0 1.8.7 2.5 0l1.956-1.957a.15.15 0 0 1 .252.072z',
    },
  ],
];

/**
 * @component @name BoneFracture
 * @description Lucide SVG icon component, renders SVG Element with children.
 *
 * @preview ![img](data:image/svg+xml;base64,PHN2Zw0gIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyINCiAgd2lkdGg9IjI0Ig0KICBoZWlnaHQ9IjI0Ig0KICB2aWV3Qm94PSIwIDAgMjQgMjQiDQogIGZpbGw9Im5vbmUiDQogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCINCiAgc3Ryb2tlLXdpZHRoPSIyIg0KICBzdHJva2UtbGluZWNhcD0icm91bmQiDQogIHN0cm9rZS1saW5lam9pbj0icm91bmQiDQo+DQogIDxwYXRoIGQ9Ik0xNCA0LjVhMSAxIDAgMCAxIDUgMCAuNS41IDAgMCAwIC41LjUgMSAxIDAgMCAxIDAgNWMtLjgxIDAtMS44LS43LTIuNSAwbC0xLjk1OCAxLjk1N2EuMTUuMTUgMCAwIDEtLjI1Mi0uMDcybC0uNDkzLTIuMDdhLjE1LjE1IDAgMCAwLS4xMTEtLjExMmwtMi4wNzItLjQ5NGEuMTUuMTUgMCAwIDEtLjA3Mi0uMjUyTDE0IDdjLjctLjcgMC0xLjY5IDAtMi41IiAvPg0KICA8cGF0aCBkPSJtMTYgMjAtMS0yIiAvPg0KICA8cGF0aCBkPSJtMjAgMTYtMi0xIiAvPg0KICA8cGF0aCBkPSJtNCA4IDIgMSIgLz4NCiAgPHBhdGggZD0ibTggNCAxIDIiIC8+DQogIDxwYXRoIGQ9Ik05LjY5OCAxNC4xOWEuMTUuMTUgMCAwIDAgLjExMi4xMTJsMi4wNzQuNDg5YS4xNS4xNSAwIDAgMSAuMDcyLjI1MkwxMCAxN2MtLjcuNyAwIDEuNjkgMCAyLjVhMSAxIDAgMCAxLTUgMCAuNDk1LjQ5NSAwIDAgMC0uNS0uNSAxIDEgMCAwIDEgMC01Yy44MSAwIDEuOC43IDIuNSAwbDEuOTU2LTEuOTU3YS4xNS4xNSAwIDAgMSAuMjUyLjA3MnoiIC8+DQo8L3N2Zz4NCg==) - https://lucide.dev/icons/bone-fracture
 * @see https://lucide.dev/icons/bone-fracture - Lucide icon page
 *
 * @param {Object} props - Lucide icons props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 *
 */
const BoneFracture = createLucideIcon('bone-fracture', __iconNode);

export default BoneFracture;
