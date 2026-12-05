# Publishing

Validate the pack, then check the files that would go into its ZIP:

```bash
node scripts/validate-pack.mjs <pack-directory>
node scripts/pack-check.mjs <pack-directory>
```

`node scripts/pack-check.mjs <pack-directory> --write` writes `<directory>-v<version>.zip` next to the pack. That ZIP is the file GitHub Releases hosts for one pack. It is not an npm tarball.

Market installs only packages whose names match:

```text
^@piharness/(theme|pet)-[a-z0-9][a-z0-9-]*$
```

`piHarness.partOf` and every `piHarness.parts` entry must use the same `@piharness` scope. `validate-pack.mjs` reports `marketEligible: false` otherwise.

`@example/...` packages are for local checks. They are not official, and using `--official` only changes the name. It does not list the pack.

Official packs live in [pi-Harness-packages](https://github.com/wangmiaozero/pi-Harness-packages). Send a pull request that adds one pack directory. After it is reviewed and merged to `main`, GitHub Actions publishes that directory's ZIP and updates the market catalog. Do not send the Skin Starter project itself as a pack.

A part package has `piHarness.partOf` and `clip-pack.json`. It is a separate directory and a separate ZIP. Pi-Harness shows it in the Market. Installing it merges those clips into the main pet. See `docs/PET_PACK.md` and `examples/split-pet`.

## Version

`package.json` `version` must be exactly `x.y.z`, for example `1.2.0`. Pre-release and build suffixes such as `1.2.0-beta.1` are rejected by the Market catalog. Raise the version before replacing a pack that was already published. The same version with different files is rejected.

## Limits

Pi-Harness checks every Market ZIP while extracting it:

| Limit | Value |
| --- | --- |
| Compressed ZIP | 650 MiB |
| Unpacked total | 750 MiB |
| Files in the ZIP | 40,000 |
| One file | 32 MiB |

Allowed file extensions: `.webp`, `.png`, `.jpg`, `.jpeg`, `.mp4`, `.mp3`, `.json`, `.md`, `.txt`. Files named `LICENSE`, `NOTICE`, or `README.md` (any case) are also allowed without an extension rule. Symlinks and any other file type are rejected. `validate-pack.mjs` and `pack-check.mjs` apply the same checks before you send the pull request.

## Package metadata

Use an `author` object in `package.json`, list `NOTICE` in `files`, and ship a `NOTICE` file that names the publisher and the source and license of the bundled artwork:

```json
{
  "license": "MIT",
  "author": { "name": "Your Name", "email": "you@example.com", "url": "https://example.com" },
  "files": ["theme-pack.json", "preview.webp", "assets", "LICENSE", "NOTICE", "README.md"]
}
```

The `author` field inside `theme-pack.json` and `pet-pack.json` stays a plain string.
