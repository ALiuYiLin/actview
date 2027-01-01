import { createContext, useContext } from 'actview'
import type { Ref } from 'actview'

export interface CommandContextValue {
  search: Ref<string>
  visibleItems: Map<string, boolean>
  setVisible: (id: string, visible: boolean) => void
  removeItem: (id: string) => void
}

export const CommandContext = createContext<CommandContextValue | null>(null)

export function useCommand(name: string): CommandContextValue {
  const context = useContext(CommandContext)
  if (!context) {
    throw new Error(`[shadcn] ${name} must be used inside Command.`)
  }
  return context
}
