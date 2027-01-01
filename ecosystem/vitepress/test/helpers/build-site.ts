import { build } from '../../src/node/build/build.ts'

const root = process.argv[2]
if (!root) throw new Error('missing site root')

await build(root)
