export interface CliRuntime {
  cwd?: string
}

export interface Cli {
  run(argv: readonly string[], runtime?: CliRuntime): Promise<number>
}
