// @vitest-environment node
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { AtomicProjectWriter } from '../src/infrastructure/index.ts'

const tempDirs: string[] = []
const writer = new AtomicProjectWriter()

afterEach(async () => {
  await Promise.all(
    tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })),
  )
})

describe('AtomicProjectWriter', () => {
  it('writes a new project without leaving a staging directory behind', async () => {
    const base = await makeTempDir()
    const target = join(base, 'my-app')

    await writer.write(
      [
        { path: 'package.json', contents: '{"name":"my-app"}' },
        { path: 'src/main.ts', contents: 'export {}\n' },
        { path: 'public/favicon.svg', contents: new Uint8Array([1, 2, 3]) },
      ],
      { targetDir: target, force: false },
    )

    expect(await readdir(base)).toEqual(['my-app'])
    expect(await readFile(join(target, 'package.json'), 'utf8')).toBe(
      '{"name":"my-app"}',
    )
    expect(await readFile(join(target, 'src/main.ts'), 'utf8')).toBe(
      'export {}\n',
    )
    expect(await stat(join(target, 'public/favicon.svg'))).toBeDefined()
  })

  it('allows writing into an existing empty directory', async () => {
    const base = await makeTempDir()
    const target = join(base, 'empty-app')
    await mkdir(target)

    await writer.write([{ path: 'README.md', contents: '# empty-app\n' }], {
      targetDir: target,
      force: false,
    })

    expect(await readFile(join(target, 'README.md'), 'utf8')).toBe(
      '# empty-app\n',
    )
  })

  it('refuses to overwrite a non-empty directory without force', async () => {
    const base = await makeTempDir()
    const target = join(base, 'existing-app')
    await mkdir(target)
    await writeFile(join(target, 'keep.txt'), 'keep')

    await expect(
      writer.write([{ path: 'package.json', contents: '{}' }], {
        targetDir: target,
        force: false,
      }),
    ).rejects.toMatchObject({ code: 'TARGET_DIRECTORY_NOT_EMPTY' })

    expect(await readdir(target)).toEqual(['keep.txt'])
  })

  it('overwrites generated paths while preserving unrelated files with force', async () => {
    const base = await makeTempDir()
    const target = join(base, 'existing-app')
    await mkdir(target)
    await writeFile(join(target, 'keep.txt'), 'keep')
    await writeFile(join(target, 'package.json'), 'old')

    await writer.write(
      [
        { path: 'package.json', contents: 'new' },
        { path: 'src/main.ts', contents: 'main' },
      ],
      { targetDir: target, force: true },
    )

    expect(await readFile(join(target, 'keep.txt'), 'utf8')).toBe('keep')
    expect(await readFile(join(target, 'package.json'), 'utf8')).toBe('new')
    expect(await readFile(join(target, 'src/main.ts'), 'utf8')).toBe('main')
  })

  it('rejects a target path that is a file', async () => {
    const base = await makeTempDir()
    const target = join(base, 'target.txt')
    await writeFile(target, 'file')

    await expect(
      writer.write([{ path: 'README.md', contents: 'x' }], {
        targetDir: target,
        force: true,
      }),
    ).rejects.toMatchObject({ code: 'TARGET_NOT_DIRECTORY' })
  })

  it('rejects template output paths that escape the target', async () => {
    const base = await makeTempDir()
    const target = join(base, 'safe-app')

    await expect(
      writer.write([{ path: '../escape.txt', contents: 'escape' }], {
        targetDir: target,
        force: false,
      }),
    ).rejects.toMatchObject({ code: 'INVALID_TEMPLATE_OUTPUT_PATH' })

    expect(await readdir(base)).toEqual([])
  })
})

async function makeTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'actview-cli-writer-'))
  tempDirs.push(dir)
  return dir
}
