import { RouterLink } from '@actview/router'

export function HomePage() {
  return (
    <section class="page">
      <p class="page-tag">Home</p>
      <h2>开始使用 ActView 路由</h2>
      <p>
        当前页面由 <code>@actview/router</code> 的 <code>RouterView</code> 渲染，
        路由表位于 <code>src/router.ts</code>。
      </p>
      <RouterLink class="button-link" to="/about">查看关于页</RouterLink>
    </section>
  )
}
