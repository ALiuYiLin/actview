import '../styles/components/VPTeamMembers.scoped.css';
import { computed } from 'actview';
import type { DefaultTheme } from '@actview/vitepress/theme';
import { VPTeamMembersItem } from './VPTeamMembersItem';
export interface VPTeamMembersProps {
  size?: 'small' | 'medium';
  members: DefaultTheme.TeamMember[];
  [key: string]: any;
}
export function VPTeamMembers(props: VPTeamMembersProps) {
  const size = computed(() => props.size ?? 'medium');
  const classes = computed(() => [size.value, `count-${props.members.length}`].join(' '));
  return <div {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} class={['VPTeamMembers', classes.value].join(' ')}>
      <div class="container">
        {props.members.map(member => <div key={member.name} class="item">
            <VPTeamMembersItem size={size.value} member={member} />
          </div>)}
      </div>
    </div>;
}
