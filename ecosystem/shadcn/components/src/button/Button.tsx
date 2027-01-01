import type { ButtonHTMLAttributes } from '@actview/jsx'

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
}

export function Button(props: ButtonProps) {
  const {
    variant = 'default',
    size = 'default',
    class: className,
    children,
    ...rest
  } = props

  return (
    <button
      {...rest}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      class={['sd-button', className]}
    >
      {children}
    </button>
  )
}
