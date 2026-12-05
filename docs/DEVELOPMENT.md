# Development

Skin Protocol v1 stays at the repository root: `pi-harness-skin.json`, `skin.schema.json`, and `assets/`. Pi-Harness imports that directory from Settings → Theme → Import Skin. Do not change `id` after it has been imported.

Theme and pet packages are created outside that root:

```bash
node scripts/create-theme.mjs my-theme --out ../my-theme
node scripts/create-pet.mjs my-pet --out ../my-pet
```

## Preview in the desktop app

From the Pi-Harness app checkout, run `pnpm dev:packs /path/to/theme-pack /path/to/pet-pack`. Pass a parent directory to load its immediate pack folders. The command also accepts Skin Protocol v1 directories and pet action packs. When you pass an action pack, include its main pet directory or keep both as siblings. The preview uses a temporary app profile.

`--official` sets the package name to `@piharness/theme-<slug>` or `@piharness/pet-<slug>`. It does not list the pack. Official packs are added by a reviewed pull request to `wangmiaozero/pi-Harness-packages`.

Convert a skin without editing it:

```bash
node scripts/migrate-skin.mjs . ../theme-my-custom-skin
```

The generated theme pack copies the accent and bitmaps. The original skin remains the color-token import.

`examples/split-pet` is a main pet package. `examples/split-pet-part` sets `piHarness.partOf` and can be installed on its own. Validate each directory:

```bash
node scripts/validate-pack.mjs examples/split-pet
node scripts/validate-pack.mjs examples/split-pet-part
```

## Contract check

`scripts/contract-check.mjs` compares the starter rules with a Pi-Harness checkout: the allowed file extensions, the size and file count limits, the package name, version, and pack id patterns, the theme manifest patterns, the catalog keys, the pet clip rules, and the built-in style list.

```bash
node scripts/contract-check.mjs                          # sibling ../pi-Harness working tree
node scripts/contract-check.mjs --core /path/to/pi-Harness
node scripts/contract-check.mjs --ref v2.4.25            # a released revision of that checkout
```

`PI_HARNESS_DIR` can replace `--core`. Without a checkout the script prints that it skipped and exits 0; add `--require` to make that an error. When `../pi-Harness-packages` (or `--packages <dir>`) exists, the script also compares the catalog schema and `zip.mjs` with that repository.
