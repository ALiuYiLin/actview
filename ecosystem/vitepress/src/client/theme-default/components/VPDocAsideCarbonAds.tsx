import type { DefaultTheme } from 'vitepress-actview/theme';
import { VPCarbonAds } from './VPCarbonAds';
export interface VPDocAsideCarbonAdsProps {
  carbonAds: DefaultTheme.CarbonAdsOptions;
}
export function VPDocAsideCarbonAds(props: VPDocAsideCarbonAdsProps) {
  return <div {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} class="VPDocAsideCarbonAds">
      <VPCarbonAds carbonAds={props.carbonAds} />
    </div>;
}