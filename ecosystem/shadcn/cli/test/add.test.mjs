import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const cliRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const bin = path.join(cliRoot, 'bin', 'shadcn-actview.mjs')

function runCli(args) {
  return execFileSync(process.execPath, [bin, ...args], {
    cwd: cliRoot,
    encoding: 'utf8',
  })
}

test('add button copies self-contained TSX, component CSS and theme tokens', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'shadcn-actview-'))
  try {
    const output = runCli(['add', 'button', '--theme', 'sera', '--cwd', cwd])
    const tsx = fs.readFileSync(path.join(cwd, 'components', 'button.tsx'), 'utf8')
    const css = fs.readFileSync(path.join(cwd, 'components', 'button.css'), 'utf8')
    const tokens = fs.readFileSync(path.join(cwd, 'components', 'theme.css'), 'utf8')

    assert.match(output, /components\/button\.tsx/)
    assert.ok(tsx.startsWith("import './button.css'"))
    assert.match(tsx, /export function Button/)
    assert.match(tsx, /data-slot="button"/)
    assert.match(css, /@import '\.\/theme\.css'/)
    assert.match(css, /\.sd-button/)
    assert.match(css, /@layer sd\.components/)
    assert.match(tokens, /--sd-primary/)
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true })
  }
})

test('add dialog works with another theme and can be followed by more components', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'shadcn-actview-'))
  try {
    runCli(['add', 'button', '--theme', 'lyra', '--cwd', cwd])
    runCli(['add', 'dialog', '--theme', 'lyra', '--cwd', cwd])

    const buttonCss = fs.readFileSync(path.join(cwd, 'components', 'button.css'), 'utf8')
    const dialogTsx = fs.readFileSync(path.join(cwd, 'components', 'dialog.tsx'), 'utf8')
    const dialogCss = fs.readFileSync(path.join(cwd, 'components', 'dialog.css'), 'utf8')

    assert.match(buttonCss, /border-radius: 999px/)
    assert.ok(dialogTsx.startsWith("import './dialog.css'"))
    assert.match(dialogTsx, /export function DialogContent/)
    assert.match(dialogCss, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/)
    assert.match(dialogCss, /\.sd-dialog-content/)
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true })
  }
})
