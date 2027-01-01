import type { ButtonHTMLAttributes } from '@actview/jsx'
import { mergeClass } from '../internal/class'
import { getScopeAttributes } from '../internal/scope'
import './button.scoped.css'

export type ButtonVariant =
  | 'default'
  | 'destructive'
  | 'outline'
  | 'secondary'
  | 'ghost'
  | 'link'

export type ButtonSize = 'default' | 'sm' | 'lg' | 'icon'

export interface ButtonProps extends ButtonHTMLAttributes {
  variant?: ButtonVariant
  size?: ButtonSize
  scopedId?: string
}

export function Button(props: ButtonProps) {
  const {
    variant = 'default',
    size = 'default',
    class: className,
    children,
    scopedId,
    ...rest
  } = props

  return (
    <button
      {...rest}
      {...getScopeAttributes(scopedId)}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      class={mergeClass('sd-button', className)}
    >
      {children}
    </button>
  )
}
