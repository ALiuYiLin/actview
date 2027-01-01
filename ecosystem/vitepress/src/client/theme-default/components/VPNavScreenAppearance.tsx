import '../styles/components/VPNavScreenAppearance.scoped.css';
import { computed } from 'actview';
import { useData } from '../composables/data';
import { VPSwitchAppearance } from './VPSwitchAppearance';
export interface VPNavScreenAppearanceProps {
  class?: string;
}
export function VPNavScreenAppearance(props: VPNavScreenAppearanceProps = {}) {
  const {
    site,
    theme
  } = useData();
  const show = computed(() => {
    const appearance = site.value.appearance;
    return !!appearance && appearance !== 'force-dark' && appearance !== 'force-auto';
  });
  return <>
      {show.value ? <div {...(props as any).scopedId ? {
      [(props as any).scopedId]: ""
    } : {}} class={['VPNavAppearance', 'VPNavScreenAppearance', props.class].filter(Boolean).join(' ')}>
          <p class="text">{theme.value.darkModeSwitchLabel || 'Appearance'}</p>
          <VPSwitchAppearance />
        </div> : null}
    </>;
}
