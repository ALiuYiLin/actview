import '../styles/components/VPNavScreenAppearance.scoped.css'
import { computed } from 'actview'
import { useData } from '../composables/data'
import { VPSwitchAppearance } from './VPSwitchAppearance'

export function VPNavScreenAppearance() {
  const { site, theme } = useData()

  const show = computed(() => {
    const appearance = site.value.appearance
    return (
      !!appearance &&
      appearance !== 'force-dark' &&
      appearance !== 'force-auto'
    )
  })

  return (
    <>
      {show.value ? (
        <div class="VPNavScreenAppearance">
          <p class="text">{theme.value.darkModeSwitchLabel || 'Appearance'}</p>
          <VPSwitchAppearance />
        </div>
      ) : null}
    </>
  )
}
