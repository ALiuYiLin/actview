import { computed } from 'actview'
import { isLinkExternal, normalizeLink } from '../support/utils'
export interface VPLinkProps {
  tag?: string
  href?: string
  noIcon?: boolean
  external?: boolean
  target?: string
  rel?: string
  children?: any
  [key: string]: any
}

export function VPLink(props: VPLinkProps = {}) {
  const {
    tag,
    href,
    noIcon,
    external,
    target,
    rel,
    class: className,
    children,
    ...rest
  } = props
  const isExternal = computed(() => isLinkExternal(href, target, external))
  const resolvedTag = computed(() => tag ?? (href ? 'a' : 'span'))
  return (
    <component
      is={resolvedTag.value}
      {...rest}
      class={[
        'VPLink',
        href ? 'link' : '',
        isExternal.value ? 'vp-external-link-icon' : '',
        noIcon ? 'no-icon' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      href={href ? normalizeLink(href) : undefined}
      target={target ?? (isExternal.value ? '_blank' : undefined)}
      rel={rel ?? (isExternal.value ? 'noreferrer' : undefined)}
    >
      {children ?? null}
    </component>
  )
}
