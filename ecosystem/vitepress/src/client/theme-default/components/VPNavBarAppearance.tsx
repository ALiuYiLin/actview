import '../styles/components/VPNavBarAppearance.scoped.css';
import { computed } from 'actview';
import { useData } from '../composables/data';
import { VPSwitchAppearance } from './VPSwitchAppearance';

// 显式 defineComponent：render 内允许早退 return null
export function VPNavBarAppearance(props: any) {
  const {
    site
  } = useData();
  const show = computed(() => {
    const appearance = site.value.appearance;
    return !!appearance && appearance !== 'force-dark' && appearance !== 'force-auto';
  });
  return <>
      {show.value ? <div {...(props as any).scopedId ? {
      [(props as any).scopedId]: ""
    } : {}} class={['VPNavAppearance', 'VPNavBarAppearance', props.class].filter(Boolean).join(' ')}>
          <VPSwitchAppearance />
        </div> : null}
    </>;
}
