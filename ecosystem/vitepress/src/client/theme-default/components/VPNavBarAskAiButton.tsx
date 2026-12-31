import '../styles/components/VPNavBarAskAiButton.scoped.css';
export function VPNavBarAskAiButton(props: any = {}) {
  return <button {...(props as any).scopedId ? {
    [(props as any).scopedId]: ""
  } : {}} type="button" class="VPNavBarAskAiButton">
      <span class="vpi-sparkles" aria-hidden="true" />
    </button>;
}