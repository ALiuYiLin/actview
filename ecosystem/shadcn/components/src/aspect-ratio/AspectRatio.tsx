import type { HTMLAttributes } from '@actview/jsx'

export interface AspectRatioProps extends HTMLAttributes {
  ratio?: number
  class?: any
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
      {...rest}
      data-slot="aspect-ratio"
      class={['sd-aspect-ratio', className]}
      style={mergedStyle}
    >
      <div class="sd-aspect-ratio-content">{children}</div>
    </div>
  )
}
