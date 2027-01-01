import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from '@actview/reka-ui/dialog'
import type { DialogRootProps } from '@actview/reka-ui/dialog'
import { VisuallyHidden } from '@actview/reka-ui/visually-hidden'
import { Command } from './Command'

export interface CommandDialogProps extends Omit<DialogRootProps, 'children'> {
  class?: any
  title?: string
  description?: string
  children?: any
}

export function CommandDialog(props: CommandDialogProps) {
  const {
    class: className,
    children,
    title = '命令面板',
    description = '搜索并执行命令',
    ...rest
  } = props
  return (
    <DialogRoot {...rest}>
      <DialogPortal>
        <DialogOverlay
          data-slot="command-dialog-overlay"
          class="sd-command-dialog-overlay"
        />
        <DialogContent
          data-slot="command-dialog-content"
          class={['sd-command-dialog-content', className]}
        >
          <VisuallyHidden>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </VisuallyHidden>
          <Command>{children}</Command>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  )
}
