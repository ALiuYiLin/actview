import '../styles/components/VPNavScreenMenuLink.scoped.css'
import { computed } from 'actview'
import type { DefaultTheme } from 'vitepress-actview/theme'
import { isActive } from '../../shared'
import { useData } from '../composables/data'
import { useNav } from '../composables/nav'
import { VPLink } from './VPLink'
export interface VPNavScreenMenuLinkProps {
  item: DefaultTheme.NavItemWithLink
}
export function VPNavScreenMenuLink(props: VPNavScreenMenuLinkProps) {
  const { page } = useData()
  // Vue 版 inject(navInjectionKey).closeScreen；ActView 用 useNav 模块 context
  const { closeScreen } = useNav()

  // href / isActiveLink 用 computed 包装：直接在 setup 里计算会被快照
  // （__setup 只执行一次），路由切换后菜单高亮不更新。
  const href = computed(() =>
    typeof props.item.link === 'function'
      ? props.item.link(page.value)
      : props.item.link,
  )
  const isActiveLink = computed(() =>
    isActive(
      page.value.relativePath,
      props.item.activeMatch || href.value,
      !!props.item.activeMatch,
    ),
  )
  const isCurrentLink = computed(() =>
    isActive(page.value.relativePath, href.value),
  )
  return (
    <VPLink
      class={['VPNavScreenMenuLink', isActiveLink.value ? 'active' : ''].join(
        ' ',
      )}
      href={href.value}
      target={props.item.target}
      rel={props.item.rel}
      noIcon={props.item.noIcon}
      onclick={closeScreen}
      aria-current={isCurrentLink.value ? 'page' : undefined}
    >
      <span>{props.item.text}</span>
    </VPLink>
  )
}
