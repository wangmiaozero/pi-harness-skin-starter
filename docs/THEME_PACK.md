# Theme Pack Protocol v1

`theme-pack.json` matches the manifest checked by Pi-Harness `validateThemePackManifest`.

Required: `formatVersion` 1, `id` (`^[a-z0-9][a-z0-9-]*$`), `name`, `version`, `author`, `description`, `license`, `compatiblePiHarness`, `preview`, and one to sixteen `variants`. The text fields are non-empty strings of at most 400 characters.

A variant needs `id` (`^[A-Za-z][A-Za-z0-9]*$`), `skinId` (`^[a-z0-9][a-z0-9-]*$`), `name`, `appearance` (`dark` or `light`), `portrait`, `#rrggbb` accent, and integer `frameWidth` and `frameHeight` from 1 to 8192. Optional fields are `portraitAsset`, `startup` (boolean), and `cssImages` (CSS variable names matching `^--[a-z0-9-]+$` mapped to files). Asset paths are relative segments. `..`, absolute paths, and remote URLs are rejected.

`frameWidth` and `frameHeight` are the pixel size of the portrait image. Set `startup` to `false` unless the pack ships the startup animation assets that a `rope*` style plays.

Theme pack layers can use standalone SVG images under `assets/`. The app loads them as images and supports declarative animation. Keep scripts and external resources out of the files. Skin Protocol v1 continues to accept PNG, JPEG and WebP.

This protocol does not store the Skin Protocol v1 token map. Those colors stay in `pi-harness-skin.json`.

## Built-in styles

**A theme pack can only restyle a built-in Pi-Harness style.** The app applies a variant when its `id` or `skinId` equals one of the style ids below, or when the pack `id` equals that style's official pack id. Any other id passes validation, but Pi-Harness never shows it. New styles are added only by Pi-Harness releases; a theme pack cannot add one.

| Style id | Official pack id | Scene and preview CSS variables |
| --- | --- | --- |
| `maidWhite` | `maid-white` | `--market-scene-maid-white`, `--market-preview-maid-white` |
| `office` | `office` | `--market-scene-office`, `--market-preview-office` |
| `starshipCockpit` | `starship` | `--market-starship-interior`, `--market-preview-starship` |
| `noirScholar` | `noir-scholar` | `--market-scene-noir`, `--market-preview-noir` |
| `moonlitMaid` | `moonlit-maid` | `--market-scene-moonlit`, `--market-preview-moonlit` |
| `mingSnow` | `ming-snow` | `--market-scene-ming-snow`, `--market-preview-ming-snow` |
| `zhangJuzhengSnow` | `zhang-juzheng` | `--market-scene-zhang`, `--market-preview-zhang` |
| `mingMoon` | `ming-moon` | `--market-scene-ming-moon`, `--market-preview-ming-moon` |
| `ropeWhale` | `deepseek` | none (startup animation) |
| `ropePhoebe` | `phoebe` | none |
| `ropeClaude` | `claude` | none (startup animation) |
| `ropeDeepseek` | `deepseek` | none (startup animation) |
| `deepseekPoster` | `deepseek` | `--market-scene-deepseek-poster`, `--market-preview-deepseek-poster` |
| `deepseekDream` | `deepseek` | `--market-scene-deepseek-dream`, `--market-preview-deepseek-dream` |
| `ropeGemini` | `gemini` | none (startup animation) |
| `ropeGpt` | `gpt` | none (startup animation) |
| `ropeGlm` | `glm` | none (startup animation) |
| `ropeGrok` | `grok` | none (startup animation) |
| `ropeKimi` | `kimi` | none (startup animation) |
| `ropeQwen` | `qwen` | none (startup animation) |
| `christmasSnowman` | `christmas` | `--market-christmas-sky`, `--market-christmas-aurora`, `--market-christmas-hills`, `--market-christmas-sleigh`, `--market-christmas-hero` |

The same list is in `scripts/protocol/styles.mjs`. `node scripts/create-theme.mjs <slug> --style <StyleId>` fills in the matching CSS variables, and `validate-pack.mjs` warns when no variant targets a built-in style. `node scripts/contract-check.mjs` compares the list with `MASCOT_STYLES` and `THEME_PACK_BY_STYLE` in the Pi-Harness checkout.
