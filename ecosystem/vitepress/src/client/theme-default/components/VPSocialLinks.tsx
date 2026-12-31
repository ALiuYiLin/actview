import '../styles/components/VPSocialLinks.scoped.css'
import type { DefaultTheme } from '@actview/vitepress/theme'
import { VPSocialLink } from './VPSocialLink'

export interface VPSocialLinksProps {
  links: DefaultTheme.SocialLink[]
  me?: boolean
  [key: string]: any
}

export function VPSocialLinks(props: VPSocialLinksProps) {
  const me = props.me ?? true

  return (
    <div
      class={['VPSocialLinks', props.class].filter(Boolean).join(' ')}
      scopedId={props.scopedId}
    >
      {props.links.map(({ link, icon, ariaLabel }) => (
        <VPSocialLink
          key={link}
          icon={icon}
          link={link}
          ariaLabel={ariaLabel}
          me={me}
        />
      ))}
    </div>
  )
}
