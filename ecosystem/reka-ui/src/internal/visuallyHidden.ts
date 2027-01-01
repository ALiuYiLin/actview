/**
 * Shared styles for visually hidden content and form twins. A CSS string is
 * used instead of a camelCase object so both DOM rendering and SSR output use
 * valid CSS property names.
 */
export const VISUALLY_HIDDEN_STYLE =
  'position:absolute;border:0;width:1px;height:1px;padding:0;margin:-1px;' +
  'overflow:hidden;clip:rect(0, 0, 0, 0);clip-path:inset(50%);' +
  'white-space:nowrap;word-wrap:normal;top:-1px;left:-1px'
