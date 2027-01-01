// https://vitepress.dev/guide/custom-theme
<% if (!defaultTheme) { %>import Layout from './Layout'<% if (useTs) { %>
import type { Theme } from 'vitepress-actview'<% } %>
import './style.css'

<% if (!useTs) { %>/** @type {import('vitepress-actview').Theme} */
<% } %>export default {
  Layout,
  enhanceApp() {
    // ...
  }
}<% if (useTs) { %> satisfies Theme<% } %>
<% } else { %><% if (useTs) { %>import type { Theme } from 'vitepress-actview'
<% } %>import DefaultTheme from 'vitepress-actview/theme'
import './style.css'

<% if (!useTs) { %>/** @type {import('vitepress-actview').Theme} */
<% } %>export default {
  extends: DefaultTheme,
  enhanceApp() {
    // ...
  }
}<% if (useTs) { %> satisfies Theme<% } %><% } %>
