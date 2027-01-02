import { useData } from '../composables/data'
import { VPSocialLinks } from './VPSocialLinks'
export interface VPNavScreenSocialLinksProps {
  class?: string
}
export function VPNavScreenSocialLinks(
  props: VPNavScreenSocialLinksProps = {},
) {
  const { theme } = useData()
  return (
    <>
      {theme.value.socialLinks ? (
        <VPSocialLinks
          class={['VPNavScreenSocialLinks', props.class]
            .filter(Boolean)
            .join(' ')}
          links={theme.value.socialLinks}
        />
      ) : null}
    </>
  )
}
