import '../styles/components/VPNavBarSocialLinks.scoped.css'
import { useData } from '../composables/data'
import { VPSocialLinks } from './VPSocialLinks'

export function VPNavBarSocialLinks(props: any = {}, ctx?: any) {
  const { theme } = useData()

  return (
    <>
      {theme.value.socialLinks ? (
        <VPSocialLinks
          class={['VPNavBarSocialLinks', props.class].filter(Boolean).join(' ')}
          links={theme.value.socialLinks}
        />
      ) : null}
    </>
  )
}
