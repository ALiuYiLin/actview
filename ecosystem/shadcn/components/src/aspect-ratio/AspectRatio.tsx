import type { HTMLAttributes, VNodeChildren } from '@actview/jsx'
import { Primitive } from '@actview/reka-ui'

export interface AspectRatioScope {
  /** 外层比例容器的 padding-bottom 百分比。 */
  aspect: number
}

export interface AspectRatioProps
  extends Omit<HTMLAttributes, 'children'> {
  ratio?: number
  as?: string
  asChild?: boolean
  class?: any
  scopedId?: string
  children?: VNodeChildren | ((scope: AspectRatioScope) => any)
  [key: string]: any
}

export function AspectRatio(props: AspectRatioProps) {
  const {
    ratio = 1,
    class: className,
    style,
    children,
    scopedId,
    as = 'div',
    asChild = false,
    ...rest
  } = props
  const aspect = (1 / ratio) * 100
  const pad = `${aspect.toFixed(4).replace(/\.?0+$/, '')}%`
  const mergedStyle =
    typeof style === 'string'
      ? `${style};padding-bottom:${pad}`
      : { ...(style ?? {}), paddingBottom: pad }
  const scopeProps = scopedId ? { [scopedId]: '' } : {}
  const content =
    typeof children === 'function' ? children({ aspect }) : children
  return (
    <div
      {...scopeProps}
      data-slot="aspect-ratio"
      class={['sd-aspect-ratio', className]}
      style={mergedStyle}
    >
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        class="sd-aspect-ratio-content"
      >
        {content}
      </Primitive>
    </div>
  )
}
