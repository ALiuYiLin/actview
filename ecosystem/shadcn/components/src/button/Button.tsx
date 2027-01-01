import type { ButtonHTMLAttributes } from '@actview/jsx'

function withScope<T extends Record<string, any>>(props: T): Record<string, any> {
  const { scopedId, ...rest } = props as T & { scopedId?: string }
  return scopedId ? { ...rest, [scopedId]: '' } : rest
}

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
    ...rest
  } = props

  return (
    <button
      {...withScope(rest)}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      class={['sd-button', className]}
    >
      {children}
    </button>
  )
}
