import { lstat, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { options } from './args.mjs'
import { MARKET_LIMITS, validatePackageJson, rejectUnsafeTree } from './protocol/package.mjs'
import { zipFiles } from './zip.mjs'

const parsed = options()
const root = path.resolve(parsed.positionals[0] ?? '.')
const destination = path.resolve(parsed.values.out ?? path.join(root, '..'))
const pkg = await validatePackageJson(root)
const theme = (await lstat(path.join(root, 'theme-pack.json')).catch(() => null))?.isFile() ?? false
const files = await rejectUnsafeTree(root, theme)
const result = { name: pkg.name, version: pkg.version, files: files.length }
if (parsed.flags.has('write')) {
  const { zip, unpackedSize } = zipFiles(await Promise.all(files.map(async (name) => ({ name, data: await readFile(path.join(root, name)) }))))
  if (zip.length > MARKET_LIMITS.maxTarballBytes) throw new Error('ZIP exceeds 650 MiB')
  await mkdir(destination, { recursive: true })
  const filename = `${path.basename(root)}-v${pkg.version}.zip`
  await writeFile(path.join(destination, filename), zip)
  Object.assign(result, { zip: path.join(destination, filename), compressedSize: zip.length, unpackedSize })
}
console.log(JSON.stringify(result, null, 2))
