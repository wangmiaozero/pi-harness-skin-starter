# Pet packs

`pet-pack.json` follows the Pi-Harness pet loader.

Required: `id` (`^[\w-]{1,64}$`), `name`, `nameEn`, `author`, `version`, `license`, `baseWidth`, `baseHeight`, `fps` (above 0, at most 60), and `clips`. At most 256 clips. Each clip has at most 1024 frames. A frame file is `<clip-directory-name>_001.webp` and must be a real WebP.

`idle` or `defaultAnimation` is required. Pi-Harness rejects a pack without either when it is imported or installed. `agentStateMapping` may point `thinking`, `running`, and `success` at declared clips.

## Clip fields

| Field | Rule |
| --- | --- |
| clip key | `^[\w][\w.-]*$`, at most 64 characters |
| `dir` | Optional. `<name>` or `clips/<name>`, at most 64 characters, no `..` |
| `frames` | Integer from 1 to 1024 |
| `loop` | Optional. Only `false` turns looping off |
| `frameDurationsMs` | Optional. One number per frame, each from 16 to 10000 |
| `labels` | Optional. Object of locale to menu label. Locales: `en-US`, `zh-CN`, `zh-TW`, `ja-JP`, `ko-KR`, `ru-RU`, `fr-FR`, `de-DE`. Each label is a non-empty string of at most 100 characters |
| `group` | Optional. Same rule as a clip key. Groups clips in the action menu |

## Pack fields

- `preview`: optional file name in the pack root, `.png`, `.webp`, `.jpg`, or `.jpeg`.
- `recommendedSize`: optional number. Pi-Harness rounds it and clamps it to 96 to 240.
- `renderer`: optional. The only value is `"canvas"`, which means the pet draws itself. Pi-Harness still checks every declared frame file when it imports or installs a pack, so keep the frame files.

The pack contains no JavaScript and no npm scripts.

## Main package and part packages

A package is a main package when `package.json` has no `piHarness.partOf`. A part package sets `partOf` to the main package name. That field is the only marker. Package names are not special-cased. Pi-Harness lists both, and a part can be downloaded on its own.

`piHarness.parts` is optional. When the main package lists part names there, installing the main package also downloads those parts. Leave `parts` unset when each part should be a separate download. The two fields cannot both be set. Parts do not use npm `dependencies`. A main package can list at most 8 parts.

```json
{
  "piHarness": {
    "kind": "pet",
    "compatible": ">=2.4.0",
    "partOf": "@piharness/pet-companion"
  }
}
```

The main `pet-pack.json` lists only the clips that ship in the main package. A part contains `clips/` and `clip-pack.json`, and does not contain `pet-pack.json`. Installing the part copies those clips into the installed main pet and adds them to that pet's manifest. If the main pet is not installed yet, Pi-Harness installs the main package first. The pet id does not change. Uninstalling the part removes only its clips.

## clip-pack.json

```json
{
  "formatVersion": 1,
  "clips": {
    "wave": {
      "dir": "clips/wave",
      "frames": 1,
      "loop": false,
      "frameDurationsMs": [80],
      "labels": { "en-US": "Wave", "zh-CN": "挥手" },
      "group": "play"
    }
  }
}
```

Pi-Harness checks a part package like this:

- `formatVersion` is `1` and `clips` is an object.
- Each clip name matches `^[\w][\w.-]*$`, and its `dir` is exactly `clips/<name>`.
- `frames` is an integer of at least 1. The merged pet manifest is validated again, so every clip field in the table above applies.
- `clips/` contains exactly one directory per declared clip and nothing else.
- A clip name that already exists in the installed pet is rejected.
- Every frame file `<name>_001.webp` and up must exist and be a real WebP.

`examples/split-pet` and `examples/split-pet-part` are the working example. Their names use `@example` so they are not official Market packages. A published pair uses `@piharness/pet-...` in `partOf`.

Publish the main package and each part as its own directory. See `docs/PUBLISHING.md` for the size, file count, and file type limits. A part does not have to share the main package version unless `parts` makes the main install download it.
