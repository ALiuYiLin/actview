import '../styles/components/VPTeamMembers.scoped.css';
import type { DefaultTheme } from '@actview/vitepress/theme';
import { VPTeamMembersItem } from './VPTeamMembersItem';
export interface VPTeamMembersProps {
  size?: 'small' | 'medium';
  members: DefaultTheme.TeamMember[];
  [key: string]: any;
}
export function VPTeamMembers(props: VPTeamMembersProps) {
  const size = props.size ?? 'medium';
  const classes = [size, `count-${props.members.length}`].join(' ');
  return <div {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} class={['VPTeamMembers', classes].join(' ')}>
      <div class="container">
        {props.members.map(member => <div key={member.name} class="item">
            <VPTeamMembersItem size={size} member={member} />
          </div>)}
      </div>
    </div>;
}