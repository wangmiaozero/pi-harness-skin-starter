import { mkdir, readFile, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import { options } from './args.mjs'
import { MINIMAL_WEBP } from './media.mjs'
import { BUILT_IN_STYLES, builtInStyle } from './protocol/styles.mjs'

const root = path.resolve(import.meta.dirname, '..')
const parsed = options()
const slug = parsed.positionals[0]
if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  throw new Error('Usage: node scripts/create-theme.mjs <slug> [--out dir] [--official] [--style StyleId]')
}
const official = parsed.flags.has('official')
const out = path.resolve(parsed.values.out ?? path.join(process.cwd(), `theme-${slug}`))
const style = parsed.values.style ?? 'office'
if (!/^[A-Za-z][A-Za-z0-9]*$/.test(style)) throw new Error('Theme style id must match ^[A-Za-z][A-Za-z0-9]*$')
const known = builtInStyle(style)
if (!known) {
  console.warn(
    `warning: "${style}" is not a built-in Pi-Harness style. The pack is valid, but the app will not show it. Built-in styles: ${BUILT_IN_STYLES.map((item) => item.id).join(', ')}`
  )
}
const packageName = official ? `@piharness/theme-${slug}` : `@example/theme-${slug}`
const author = parsed.values.author ?? 'wangmiao'
await assertEmpty(out)
const license = await readFile(path.join(root, 'LICENSE'))
await mkdir(path.join(out, 'assets'), { recursive: true })
await writeFile(path.join(out, 'preview.webp'), MINIMAL_WEBP)
await writeFile(path.join(out, 'assets', 'wallpaper.webp'), MINIMAL_WEBP)
await writeFile(path.join(out, 'assets', 'portrait.webp'), MINIMAL_WEBP)
await writeFile(path.join(out, 'LICENSE'), license)
const cssImages = Object.fromEntries((known?.cssImages ?? []).map((variable) => [variable, 'assets/wallpaper.webp']))
const manifest = {
  formatVersion: 1,
  id: slug,
  name: parsed.values.name ?? slug,
  version: '1.0.0',
  author,
  description: `Pi-Harness theme pack ${slug}`,
  license: 'MIT',
  compatiblePiHarness: '>=2.4.0',
  preview: 'preview.webp',
  variants: [
    {
      id: style,
      skinId: slug,
      name: parsed.values.name ?? slug,
      appearance: 'dark',
      portrait: true,
      accent: '#91a9c7',
      frameWidth: 1024,
      frameHeight: 1536,
      portraitAsset: 'assets/portrait.webp',
      startup: false,
      ...(Object.keys(cssImages).length ? { cssImages } : {})
    }
  ]
}
await writeFile(path.join(out, 'theme-pack.json'), `${JSON.stringify(manifest, null, 2)}\n`)
await writeFile(
  path.join(out, 'package.json'),
  `${JSON.stringify(
    {
      name: packageName,
      version: '1.0.0',
      private: false,
      description: manifest.description,
      license: 'MIT',
      author: { name: author },
      files: ['theme-pack.json', 'preview.webp', 'assets', 'LICENSE', 'NOTICE', 'README.md'],
      piHarness: { kind: 'theme', compatible: '>=2.4.0' }
    },
    null,
    2
  )}\n`
)
await writeFile(path.join(out, 'NOTICE'), notice(manifest.name, author))
await writeFile(
  path.join(out, 'README.md'),
  `# ${packageName}

Independent theme pack. It does not depend on the Skin Starter directory.

Pi-Harness shows a market theme only for its built-in styles. This variant uses \`${style}\`${known ? '' : ', which is not a built-in style, so the app will not show it'}. The app applies a variant when its \`id\` or \`skinId\` is a built-in style id, or when the pack \`id\` is that style's official pack id. New styles are added only by Pi-Harness releases. See \`docs/THEME_PACK.md\` in the Skin Starter for the list.

\`frameWidth\` and \`frameHeight\` are the pixel size of the portrait. Replace the placeholder images and update both numbers. Color tokens still belong to Skin Protocol v1 and are imported with \`pi-harness-skin.json\`.

A package name under \`@piharness\` does not put the pack in the official market. Official packs are added by a reviewed pull request to \`wangmiaozero/pi-Harness-packages\`. Market accepts only:

\`^@piharness/(theme|pet)-[a-z0-9][a-z0-9-]*$\`

This package is ${official ? 'named for the official scope' : 'an example package and is not an official market package'}.
`
)
console.log(out)

function notice(name, publisher) {
  return `${name}\nPublisher: ${publisher}\nLicense: MIT\n\nList the source and license of every bundled image, video, and sound here.\n`
}

async function assertEmpty(directory) {
  try {
    await access(directory)
    throw new Error(`Refusing to overwrite ${directory}`)
  } catch (error) {
    if (error && error.code !== 'ENOENT') throw error
  }
}
