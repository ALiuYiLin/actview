import '../styles/components/VPHomeSponsors.scoped.css';
import { computed } from 'actview';
import { VPSponsors } from './VPSponsors';
import { VPButton } from './VPButton';
export interface Sponsor {
  name: string;
  img: string;
  url: string;
}
export interface Sponsors {
  tier: string;
  size?: 'medium' | 'big';
  items: Sponsor[];
}
export interface VPHomeSponsorsProps {
  message?: string;
  actionText?: string;
  actionLink?: string;
  data: Sponsors[];
}
export function VPHomeSponsors(props: VPHomeSponsorsProps) {
  const actionText = computed(() => props.actionText ?? 'Become a sponsor');
  return <section {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} class="VPHomeSponsors">
      <div class="container">
        <div class="header">
          <div class="love">
            <span class="vpi-heart icon" />
          </div>
          {props.message ? <h2 class="message">{props.message}</h2> : null}
        </div>

        <div class="sponsors">
          <VPSponsors mode="normal" data={props.data} />
        </div>

        {props.actionLink ? <div class="action">
            <VPButton theme="sponsor" text={actionText.value} href={props.actionLink} />
          </div> : null}
      </div>
    </section>;
}
