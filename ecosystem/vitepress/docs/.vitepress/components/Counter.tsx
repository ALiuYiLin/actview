import { ref } from 'actview'

export default function Counter(props: any) {
  const count = ref(0)
  return (
    <button
      style="border: 1px solid var(--vp-c-brand-1); border-radius: 8px; padding: 4px 14px; cursor: pointer;"
      onClick={() => count.value++}
    >
      {props.label ?? 'count'}: {count.value}
    </button>
  )
}
