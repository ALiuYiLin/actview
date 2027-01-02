export interface CliErrorOptions {
  code?: string
  hint?: string
  cause?: unknown
}

/** 预期的 CLI 错误：由入口统一输出，不打印堆栈。 */
export class CliError extends Error {
  readonly code: string
  readonly hint?: string

  constructor(message: string, options: CliErrorOptions = {}) {
    super(
      message,
      options.cause === undefined ? undefined : { cause: options.cause },
    )
    this.name = 'CliError'
    this.code = options.code ?? 'CLI_ERROR'
    this.hint = options.hint
  }
}

export class PromptCancelledError extends CliError {
  constructor() {
    super('操作已取消', { code: 'PROMPT_CANCELLED' })
  }
}
