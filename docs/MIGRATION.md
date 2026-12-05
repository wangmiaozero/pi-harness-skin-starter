# Migrating a skin to a theme pack

Skin Protocol v1 and Theme Pack Protocol v1 stay separate.

| | Skin Protocol v1 | Theme Pack Protocol v1 |
|---|---|---|
| File | `pi-harness-skin.json` | `theme-pack.json` |
| Use | Settings → Theme → Import Skin | Resource Market theme package |
| Colors | Full token map, including `rgba()` | One `#rrggbb` accent per variant |
| Images | PNG, JPEG, WebP under 12 MiB | PNG, JPEG, WebP, plus the theme manifest |

```bash
node scripts/migrate-skin.mjs <skin-directory> <new-theme-directory> [--style <StyleId>]
```

The script validates the skin, copies `preview`, `wallpaper`, and `portrait` when they exist, and writes `@example/theme-<skin-id>`. An empty asset map gets a 1×1 `preview.webp` placeholder. The source manifest is not opened for writing.

After migration:

1. Keep importing the original directory when the color tokens must stay active.
2. Run `node scripts/validate-pack.mjs <new-theme-directory>`.
3. Replace the placeholder preview before publishing.
4. The variant targets the built-in style given by `--style` (default `office`). Pi-Harness shows a market theme only for a built-in style, and new styles come only with Pi-Harness releases. See `docs/THEME_PACK.md` for the list.
5. Set `frameWidth` and `frameHeight` to the portrait pixel size. The script writes 1024 × 1536.
