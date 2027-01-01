import '../styles/components/VPCarbonAds.scoped.css';
import { ref, watch } from 'actview';
import type { DefaultTheme } from '@actview/vitepress/theme';
import { onMounted } from 'actview';
import { useMediaQuery } from '../composables/aside';
import { useData } from '../composables/data';
export interface VPCarbonAdsProps {
  carbonAds: DefaultTheme.CarbonAdsOptions;
}
export function VPCarbonAds(props: VPCarbonAdsProps) {
  const {
    page
  } = useData();
  const carbonOptions = props.carbonAds;
  const isAsideVisible = useMediaQuery('(min-width: 80rem)');
  const container = ref<HTMLElement | undefined>(undefined);
  let isInitialized = false;
  function init() {
    if (!isInitialized) {
      isInitialized = true;
      const params = new URLSearchParams({
        serve: carbonOptions.code,
        placement: carbonOptions.placement,
        format: carbonOptions?.format || 'classic'
      });
      const s = document.createElement('script');
      s.id = '_carbonads_js';
      s.src = `//cdn.carbonads.com/carbon.js?${params.toString()}`;
      s.async = true;
      container.value?.appendChild(s);
    }
  }
  watch(() => page.value.relativePath, () => {
    if (isInitialized && isAsideVisible.value) {
      ;
      (window as any)._carbonads?.refresh();
    }
  });
  if (carbonOptions) {
    onMounted(() => {
      if (isAsideVisible.value) {
        init();
      } else {
        watch(isAsideVisible, wide => wide && init());
      }
    });
  }
  return <div {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} class="VPCarbonAds" ref={container} />;
}
