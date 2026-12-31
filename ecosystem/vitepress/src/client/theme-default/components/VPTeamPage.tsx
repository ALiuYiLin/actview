import '../styles/components/VPTeamPage.scoped.css';
export interface VPTeamPageProps {
  children?: any;
}
export function VPTeamPage(props: VPTeamPageProps) {
  return <div {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} class="VPTeamPage">{props.children}</div>;
}