import '../styles/components/VPButton.scoped.css'
import { computed } from 'actview'
import { EXTERNAL_URL_RE } from '../../shared'
import { normalizeLink } from '../support/utils'
export interface VPButtonProps {
  tag?: string
  size?: 'medium' | 'big'
  theme?: 'brand' | 'alt' | 'sponsor'
  text?: string
  href?: string
  target?: string
  rel?: string
  children?: any
  [key: string]: any
}

export function VPButton(props: VPButtonProps = {}) {
  const {
    tag,
    size = 'medium',
    theme = 'brand',
    text,
    href,
    target,
    rel,
    children,
    class: className,
    ...rest
  } = props
  const isExternal = computed(() => !!(href && EXTERNAL_URL_RE.test(href)))
  const resolvedTag = computed(() => tag || (href ? 'a' : 'button'))
  return (
    <component
      is={resolvedTag.value}
      {...rest}
      class={['VPButton', size, theme, className].filter(Boolean).join(' ')}
      href={href ? normalizeLink(href) : undefined}
      target={target ?? (isExternal.value ? '_blank' : undefined)}
      rel={rel ?? (isExternal.value ? 'noreferrer' : undefined)}
    >
      {children ?? text ?? null}
    </component>
  )
}
