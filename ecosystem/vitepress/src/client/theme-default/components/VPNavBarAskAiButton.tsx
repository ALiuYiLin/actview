import '../styles/components/VPNavBarAskAiButton.scoped.css';
export interface VPNavBarAskAiButtonProps {
  onclick?: () => void;
  'aria-label'?: string;
  'aria-keyshortcuts'?: string;
  class?: string;
  [key: string]: any;
}
export function VPNavBarAskAiButton(props: VPNavBarAskAiButtonProps = {}) {
  return <button {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} type="button" class={['VPNavBarAskAiButton', props.class].filter(Boolean).join(' ')} aria-label={props['aria-label']} aria-keyshortcuts={props['aria-keyshortcuts']} onclick={props.onclick}>
      <span class="vpi-sparkles" aria-hidden="true" />
    </button>;
}
