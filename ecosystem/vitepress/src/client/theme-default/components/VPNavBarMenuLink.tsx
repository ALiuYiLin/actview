import '../styles/components/VPNavBarMenuLink.scoped.css'
import { computed } from 'actview'
import type { DefaultTheme } from 'vitepress-actview/theme'
import { isActive } from '../../shared'
import { useData } from '../composables/data'
import { VPLink } from './VPLink'
export interface VPNavBarMenuLinkProps {
  item: DefaultTheme.NavItemWithLink
}
export function VPNavBarMenuLink(props: VPNavBarMenuLinkProps) {
  const { page } = useData()

  // href / isActiveLink 用 computed 包装：直接在 setup 里计算会被快照
  // （__setup 只执行一次，渲染函数闭包捕获旧值），路由切换后导航高亮不更新。
  // computed 让渲染函数每次重渲染都读最新 page.value / props.item。
  const href = computed(() =>
    typeof props.item.link === 'function'
      ? props.item.link(page.value)
      : props.item.link,
  )
  const isActiveLink = computed(() => {
    return isActive(
      page.value.relativePath,
      props.item.activeMatch || href.value,
      !!props.item.activeMatch,
    )
  })
  const isCurrentLink = computed(() => {
    return isActive(page.value.relativePath, href.value)
  })
  function getCls() {
    return ['VPNavBarMenuLink', isActiveLink.value ? 'active' : ''].join(' ')
  }
  return (
    <VPLink
      class={getCls()}
      href={href.value}
      target={props.item.target}
      rel={props.item.rel}
      noIcon={props.item.noIcon}
      tabindex="0"
      aria-current={isCurrentLink.value ? 'page' : undefined}
    >
      <span>{props.item.text ?? ''}</span>
    </VPLink>
  )
}
