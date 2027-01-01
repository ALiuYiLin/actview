export interface CliRuntime {
  cwd?: string
  interactive?: boolean
}

export interface Cli {
  run(argv: readonly string[], runtime?: CliRuntime): Promise<number>
}
