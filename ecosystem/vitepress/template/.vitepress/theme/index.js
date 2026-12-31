// https://vitepress.dev/guide/custom-theme
<% if (!defaultTheme) { %>import Layout from './Layout'<% if (useTs) { %>
import type { Theme } from '@actview/vitepress'<% } %>
import './style.css'

<% if (!useTs) { %>/** @type {import('@actview/vitepress').Theme} */
<% } %>export default {
  Layout,
  enhanceApp() {
    // ...
  }
}<% if (useTs) { %> satisfies Theme<% } %>
<% } else { %><% if (useTs) { %>import type { Theme } from '@actview/vitepress'
<% } %>import DefaultTheme from '@actview/vitepress/theme'
import './style.css'

<% if (!useTs) { %>/** @type {import('@actview/vitepress').Theme} */
<% } %>export default {
  extends: DefaultTheme,
  enhanceApp() {
    // ...
  }
}<% if (useTs) { %> satisfies Theme<% } %><% } %>
