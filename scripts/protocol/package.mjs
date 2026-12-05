import { lstat, readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

/** Mirrors Pi-Harness src/main/market/limits.ts and src/shared/market/package-name.ts. */
export const MARKET_PACKAGE_NAME = /^@piharness\/(theme|pet)-[a-z0-9][a-z0-9-]*$/
export const MARKET_LIMITS = {
  maxTarballBytes: 650 * 1024 * 1024,
  maxUnpackedBytes: 750 * 1024 * 1024,
  maxEntries: 40_000,
  maxFileBytes: 32 * 1024 * 1024
}
export const MARKET_FILE_EXTENSIONS = new Set(['.webp', '.png', '.jpg', '.jpeg', '.mp4', '.mp3', '.json', '.md', '.txt'])
export const MARKET_BARE_FILES = new Set(['license', 'notice', 'readme.md'])
export const PACKAGE_VERSION = /^\d+\.\d+\.\d+$/
const PART_PACKAGE_NAME = /^@(?:piharness|example)\/(?:theme|pet)-[a-z0-9][a-z0-9-]*$/
const SKIPPED = new Set(['.preview', 'node_modules', '.git'])

/** The Market catalog rejects a package, or a partOf/parts reference, outside the @piharness scope. */
export function marketEligible(pkg) {
  if (typeof pkg === 'string') return MARKET_PACKAGE_NAME.test(pkg)
  if (!pkg || typeof pkg.name !== 'string' || !MARKET_PACKAGE_NAME.test(pkg.name)) return false
  const { parts, partOf } = readHarness(pkg)
  if (partOf && !MARKET_PACKAGE_NAME.test(partOf)) return false
  return parts.every((name) => MARKET_PACKAGE_NAME.test(name))
}

export async function validatePackageJson(root) {
  const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
  if (typeof pkg.name !== 'string' || !pkg.name.trim()) throw new Error('package.json is missing name')
  if (typeof pkg.version !== 'string' || !PACKAGE_VERSION.test(pkg.version)) {
    throw new Error('package.json version must be x.y.z')
  }
  if (pkg.scripts && Object.keys(pkg.scripts).length) throw new Error('Resource packages cannot contain npm scripts')
  if (pkg.dependencies || pkg.devDependencies || pkg.optionalDependencies) {
    throw new Error('Resource packages cannot depend on other packages')
  }
  if (pkg.publishConfig) throw new Error('Resource packages cannot contain publishConfig')
  const text = JSON.stringify(pkg)
  if (text.includes('/Users/') || text.includes('C:\\')) throw new Error('package.json contains a local absolute path')
  readHarness(pkg)
  return pkg
}

/** A package is a main package unless `piHarness.partOf` names its main package. */
export function readHarness(pkg) {
  const harness = pkg.piHarness
  if (!harness || typeof harness !== 'object' || Array.isArray(harness)) {
    return { parts: [], partOf: null }
  }
  const { parts, partOf } = harness
  if (parts !== undefined && partOf !== undefined) {
    throw new Error('piHarness.parts and piHarness.partOf cannot both be set')
  }
  if (partOf !== undefined) {
    if (typeof partOf !== 'string' || !PART_PACKAGE_NAME.test(partOf) || partOf === pkg.name) {
      throw new Error('piHarness.partOf must name the main theme or pet package')
    }
    return { parts: [], partOf }
  }
  if (parts !== undefined) {
    if (!Array.isArray(parts) || parts.length < 1 || parts.length > 8) {
      throw new Error('piHarness.parts must list 1 to 8 package names')
    }
    for (const name of parts) {
      if (typeof name !== 'string' || !PART_PACKAGE_NAME.test(name) || name === pkg.name || parts.indexOf(name) !== parts.lastIndexOf(name)) {
        throw new Error(`piHarness.parts entry is invalid: ${name}`)
      }
    }
    return { parts, partOf: null }
  }
  return { parts: [], partOf: null }
}

/** Applies the checks Pi-Harness runs while extracting a Market ZIP. Returns the packed file list. */
export async function rejectUnsafeTree(root, theme = false) {
  const entries = await walk(root)
  if (entries.length > MARKET_LIMITS.maxEntries) {
    throw new Error(`Package has too many files: ${entries.length} (limit ${MARKET_LIMITS.maxEntries})`)
  }
  let unpacked = 0
  for (const relative of entries) {
    const full = path.join(root, relative)
    const stat = await lstat(full)
    if (stat.isSymbolicLink()) throw new Error(`Symlink is not allowed: ${relative}`)
    if (!stat.isFile()) throw new Error(`Special file is not allowed: ${relative}`)
    if (stat.size > MARKET_LIMITS.maxFileBytes) throw new Error(`File exceeds 32 MiB: ${relative}`)
    unpacked += stat.size
    if (unpacked > MARKET_LIMITS.maxUnpackedBytes) throw new Error('Package unpacks beyond 750 MiB')
    const base = path.basename(relative).toLowerCase()
    if (MARKET_BARE_FILES.has(base)) continue
    const themeSvg = theme && relative.startsWith('assets/') && base.endsWith('.svg')
    if (!MARKET_FILE_EXTENSIONS.has(path.extname(base)) && !themeSvg) throw new Error(`File type is not allowed: ${relative}`)
  }
  return entries
}

export async function walk(root, prefix = '') {
  const found = []
  for (const entry of await readdir(path.join(root, prefix), { withFileTypes: true })) {
    if (SKIPPED.has(entry.name)) continue
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) found.push(...(await walk(root, relative)))
    else found.push(relative)
  }
  return found
}
