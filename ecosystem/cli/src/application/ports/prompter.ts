export interface TextPromptOptions {
  message: string
  placeholder?: string
  initialValue?: string
  validate?: (value: string) => string | undefined
}

export interface ConfirmPromptOptions {
  message: string
  initialValue: boolean
}

export interface SelectOption<T extends string> {
  value: T
  label: string
  hint?: string
}

export interface SelectPromptOptions<T extends string> {
  message: string
  options: readonly SelectOption<T>[]
  initialValue?: T
}

export interface Prompter {
  text(options: TextPromptOptions): Promise<string>
  confirm(options: ConfirmPromptOptions): Promise<boolean>
  select<T extends string>(options: SelectPromptOptions<T>): Promise<T>
}
