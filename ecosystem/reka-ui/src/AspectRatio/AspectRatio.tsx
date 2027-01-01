import { computed } from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface AspectRatioScope {
  /** Wrapper padding-bottom percentage: `(1 / ratio) * 100`. */
  aspect: number
}

export interface AspectRatioProps extends PrimitiveProps {
  /** Desired ratio, for example `16 / 9`. Defaults to `1`. */
  ratio?: number
  children?: VNodeChildren | ((scope: AspectRatioScope) => any)
}

export function AspectRatio(props: AspectRatioProps) {
  const {
    as = 'div',
    asChild = false,
    ratio = 1,
    style,
    children,
    ...rest
  } = props
  const aspect = computed(() => (1 / ratio) * 100)
  return (
    <div
      data-reka-aspect-ratio-wrapper=""
      style={`position:relative;width:100%;padding-bottom:${aspect.value}%`}
    >
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        style={mergeStyle(style, 'position:absolute;inset:0px')}
      >
        {typeof children === 'function'
          ? children({ aspect: aspect.value })
          : children}
      </Primitive>
    </div>
  )
}
