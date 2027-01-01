#!/usr/bin/env node
import { CliError, createCli } from '../index.ts'

try {
  const cli = createCli()
  process.exitCode = await cli.run(process.argv.slice(2))
} catch (error) {
  if (error instanceof CliError) {
    console.error(`✖ ${error.message}`)
    if (error.hint) console.error(error.hint)
  } else {
    console.error(error instanceof Error ? error.message : String(error))
  }
  process.exitCode = 1
}
