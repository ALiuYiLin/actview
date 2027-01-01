import type { HTMLAttributes } from '@actview/jsx'

function withScope<T extends Record<string, any>>(props: T): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

export interface AspectRatioProps extends HTMLAttributes {
  ratio?: number
  class?: any
  scopedId?: string
}

export function AspectRatio(props: AspectRatioProps) {
  const { ratio = 1, class: className, style, children, ...rest } = props
  const pad = `${(100 / ratio).toFixed(4).replace(/\.?0+$/, '')}%`
  const mergedStyle =
    typeof style === 'string'
      ? `${style};padding-bottom:${pad}`
      : { ...(style ?? {}), paddingBottom: pad }
  return (
    <div
      {...withScope(rest)}
      data-slot="aspect-ratio"
      class={['sd-aspect-ratio', className]}
      style={mergedStyle}
    >
      <div class="sd-aspect-ratio-content">{children}</div>
    </div>
  )
}
