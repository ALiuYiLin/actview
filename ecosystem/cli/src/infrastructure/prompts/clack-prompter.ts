import { cancel, confirm, isCancel, select, text } from '@clack/prompts'
import type { Option as ClackOption } from '@clack/prompts'
import type {
  ConfirmPromptOptions,
  Prompter,
  SelectPromptOptions,
  TextPromptOptions,
} from '../../application/index.ts'
import { PromptCancelledError } from '../../shared/index.ts'

export class ClackPrompter implements Prompter {
  async text(options: TextPromptOptions): Promise<string> {
    const value = await text({
      message: options.message,
      placeholder: options.placeholder,
      initialValue: options.initialValue,
      validate: options.validate
        ? (input) => options.validate?.(input ?? '')
        : undefined,
    })
    return this.unwrap(value)
  }

  async confirm(options: ConfirmPromptOptions): Promise<boolean> {
    const value = await confirm({
      message: options.message,
      initialValue: options.initialValue,
    })
    return this.unwrap(value)
  }

  async select<T extends string>(options: SelectPromptOptions<T>): Promise<T> {
    const value = await select<T>({
      message: options.message,
      options: options.options.map((option) => ({
        ...option,
      })) as ClackOption<T>[],
      initialValue: options.initialValue,
    })
    return this.unwrap(value)
  }

  private unwrap<T>(value: T | symbol): T {
    if (isCancel(value)) {
      cancel('操作已取消')
      throw new PromptCancelledError()
    }
    return value as T
  }
}
