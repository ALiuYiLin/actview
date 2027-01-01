/**
 * Social icons used during the current SSR render. The node build renders
 * pages serially, then turns this set into `vp-icons.css`.
 */
export const vpSocialIcons = new Set<string>()
