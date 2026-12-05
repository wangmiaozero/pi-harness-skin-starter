import { execFile } from 'node:child_process'
import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'
import { options } from './args.mjs'
import { MARKET_BARE_FILES, MARKET_FILE_EXTENSIONS, MARKET_LIMITS, MARKET_PACKAGE_NAME, PACKAGE_VERSION } from './protocol/package.mjs'
import { CLIP_LABEL_LOCALES, MAX_CLIP_NAME_LENGTH, MAX_CLIPS, MAX_FRAMES_PER_CLIP, PACK_ID as PET_PACK_ID, PET_SIZE_MAX, PET_SIZE_MIN } from './protocol/pet.mjs'
import { BUILT_IN_STYLES } from './protocol/styles.mjs'
import { THEME_PATTERNS } from './protocol/theme.mjs'

const parsed = options()
const starter = path.resolve(import.meta.dirname, '..')
const core = path.resolve(parsed.values.core ?? process.env.PI_HARNESS_DIR ?? path.join(starter, '../pi-Harness'))
const packages = path.resolve(parsed.values.packages ?? process.env.PI_HARNESS_PACKAGES_DIR ?? path.join(starter, '../pi-Harness-packages'))
const drift = []

if (!(await present(path.join(core, 'src/main/market/limits.ts')))) {
  if (parsed.flags.has('require')) throw new Error(`Pi-Harness checkout not found: ${core}`)
  console.log(`contract check skipped: no Pi-Harness checkout at ${core} (pass --core <dir>)`)
  process.exit(0)
}

// --ref reads a committed or released app revision instead of the working tree.
const ref = parsed.values.ref
const src = async (relative) =>
  ref
    ? (await promisify(execFile)('git', ['-C', core, 'show', `${ref}:${relative}`], { maxBuffer: 16 * 1024 * 1024 })).stdout
    : readFile(path.join(core, relative), 'utf8')
const [limits, theme, names, catalog, installer, petPack, desktop, language, registry, mascot, stylePacks] = await Promise.all([
  src('src/main/market/limits.ts'),
  src('src/shared/market/theme-manifest.ts'),
  src('src/shared/market/package-name.ts'),
  src('src/shared/market/catalog.ts'),
  src('src/main/market/installer.ts'),
  src('src/main/pet/pack.ts'),
  src('src/shared/pet/desktop.ts'),
  src('src/shared/constants/language.ts'),
  src('src/main/pet/registry.ts'),
  src('src/shared/constants/mascot.ts'),
  src('src/shared/market/style-packs.ts')
])

for (const key of ['maxTarballBytes', 'maxUnpackedBytes', 'maxEntries', 'maxFileBytes']) {
  same(`MARKET_LIMITS.${key}`, number(limits, new RegExp(`${key}:\\s*([\\d_ *]+)`)), MARKET_LIMITS[key])
}
same('MARKET_FILE_EXTENSIONS', strings(block(limits, /MARKET_FILE_EXTENSIONS = new Set\(\[([\s\S]*?)\]\)/)), [...MARKET_FILE_EXTENSIONS])
same('MARKET_BARE_FILES', strings(block(limits, /MARKET_BARE_FILES = new Set\(\[([\s\S]*?)\]\)/)), [...MARKET_BARE_FILES])
same('MARKET_PACKAGE_NAME', regex(names, 'MARKET_PACKAGE_NAME'), MARKET_PACKAGE_NAME.source)

for (const [name, pattern] of Object.entries(THEME_PATTERNS)) same(`theme ${name}`, regex(theme, name), pattern.source)
expect('theme accent pattern', theme.includes('/^#[0-9a-fA-F]{6}$/'))
expect('theme required fields', theme.includes(`['name', 'version', 'author', 'description', 'license', 'compatiblePiHarness']`))
expect('theme frame size 1..8192', theme.includes('size < 1 || size > 8192'))
expect('theme variants 1..16', theme.includes('rawVariants.length < 1 || rawVariants.length > 16'))

const schema = JSON.parse(await readFile(path.join(starter, 'protocol/market-catalog.schema.json'), 'utf8'))
const catalogKeys = strings(block(catalog, /const keys = \[([\s\S]*?)\]/))
same('catalog keys', catalogKeys, schema.$defs.package.required)
same('catalog key count', catalogKeys.length, 14)
same('catalog VERSION', regex(catalog, 'VERSION'), PACKAGE_VERSION.source)

same('pet MAX_CLIPS', number(petPack, /const MAX_CLIPS = ([\d_]+)/), MAX_CLIPS)
same('pet MAX_FRAMES_PER_CLIP', number(petPack, /const MAX_FRAMES_PER_CLIP = ([\d_]+)/), MAX_FRAMES_PER_CLIP)
same('pet MAX_CLIP_NAME_LENGTH', number(petPack, /const MAX_CLIP_NAME_LENGTH = ([\d_]+)/), MAX_CLIP_NAME_LENGTH)
same('pet PACK_ID_PATTERN', regex(desktop, 'PACK_ID_PATTERN'), PET_PACK_ID.source)
same('pet DESKTOP_PET_SIZE_MIN', number(desktop, /DESKTOP_PET_SIZE_MIN = ([\d_]+)/), PET_SIZE_MIN)
same('pet DESKTOP_PET_SIZE_MAX', number(desktop, /DESKTOP_PET_SIZE_MAX = ([\d_]+)/), PET_SIZE_MAX)
same('pet label locales', strings(block(language, /APP_LANGUAGES = \[([\s\S]*?)\]/)).filter((item) => item !== 'auto'), CLIP_LABEL_LOCALES)
expect('pet renderer canvas', petPack.includes(`value['renderer'] === 'canvas'`))
expect('pet idle or defaultAnimation on import', registry.includes(`!manifest.clips['idle'] && !manifest.defaultAnimation`))
expect('clip-pack dir rule', installer.includes('body.dir !== `clips/${name}`'))
expect('clip-pack formatVersion', installer.includes('raw.formatVersion !== 1'))

const styles = strings(block(mascot, /MASCOT_STYLES = \[([\s\S]*?)\]/)).filter((item) => item !== 'none')
same('built-in style ids', styles, BUILT_IN_STYLES.map((style) => style.id))
const packByStyle = Object.fromEntries([...block(stylePacks, /THEME_PACK_BY_STYLE[^=]*= \{([\s\S]*?)\}/).matchAll(/(\w+):\s*'([^']+)'/g)].map((m) => [m[1], m[2]]))
same('style theme packs', packByStyle, Object.fromEntries(BUILT_IN_STYLES.map((style) => [style.id, style.pack])))

if ((await readFile(path.join(starter, 'protocol/market-catalog.schema.json'), 'utf8')) !== (await src('src/shared/market/market-catalog.schema.json'))) {
  drift.push('protocol/market-catalog.schema.json differs from the app schema')
}
const pairs = []
let packagesChecked = false
if (await present(path.join(packages, 'scripts/market-lib.mjs'))) {
  packagesChecked = true
  pairs.push(
    [path.join(starter, 'protocol/market-catalog.schema.json'), path.join(packages, 'schema/market-catalog.schema.json')],
    [path.join(starter, 'scripts/zip.mjs'), path.join(packages, 'scripts/zip.mjs')]
  )
  const lib = await readFile(path.join(packages, 'scripts/market-lib.mjs'), 'utf8')
  for (const needle of ['650 * 1024 * 1024', '750 * 1024 * 1024']) expect(`pi-Harness-packages ${needle}`, lib.includes(needle))
}
for (const [left, right] of pairs) {
  if ((await readFile(left, 'utf8')) !== (await readFile(right, 'utf8'))) drift.push(`${path.relative(starter, left)} differs from ${right}`)
}

if (drift.length) throw new Error(`Protocol contract drifted:\n- ${drift.join('\n- ')}`)
console.log(`protocol contract matches Pi-Harness at ${core}${ref ? ` (${ref})` : ''}`)
console.log(packagesChecked ? `pi-Harness-packages checked at ${packages}` : `pi-Harness-packages not found at ${packages}; skipped its schema and zip checks`)

function same(label, actual, wanted) {
  if (JSON.stringify(actual) !== JSON.stringify(wanted)) drift.push(`${label}: app ${JSON.stringify(actual)}, starter ${JSON.stringify(wanted)}`)
}

function expect(label, ok) {
  if (!ok) drift.push(`${label}: not found in the app source`)
}

function block(source, pattern) {
  return source.match(pattern)?.[1] ?? ''
}

function strings(text) {
  return [...text.matchAll(/'([^']*)'/g)].map((match) => match[1])
}

function number(source, pattern) {
  const expression = source.match(pattern)?.[1]
  if (!expression) return null
  return expression.split('*').reduce((total, part) => total * Number(part.replaceAll('_', '').trim()), 1)
}

function regex(source, name) {
  return source.match(new RegExp(`const ${name}\\s*=\\s*\\/(.+)\\/[a-z]*\\s*$`, 'm'))?.[1] ?? null
}

async function present(file) {
  try {
    await access(file)
    return true
  } catch {
    return false
  }
}
