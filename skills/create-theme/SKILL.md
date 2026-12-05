---
name: create-theme
description: Create an independent Pi-Harness theme pack from the skin starter template. Use when the user asks to create a Pi-Harness theme pack, theme-pack.json, or a market theme.
---

# Create a theme pack

1. Read `AGENTS.md`. Do not edit the Pi-Harness application. Do not change the root skin id in `pi-harness-skin.json`.
2. Choose a kebab-case slug. The theme id uses that slug. The default package name is `@example/theme-<slug>`.
3. Use `--official` only when the user explicitly owns `@piharness`. A matching name does not list the pack.
4. Run `node scripts/create-theme.mjs <slug> --out <new-directory>`. Refuse if the directory exists.
5. Put real wallpaper and portrait files under `assets/` and point `theme-pack.json` at them. Keep paths relative.
6. Set `accent` to `#rrggbb`. Full color tokens stay in Skin Protocol v1; do not delete `pi-harness-skin.json` to represent them.
7. Pass `--style <StyleId>` with a built-in style from `docs/THEME_PACK.md` (default `office`). Pi-Harness shows a theme only when a variant `id` or `skinId` is a built-in style. New styles come only from Pi-Harness releases. Set `frameWidth` and `frameHeight` to the portrait pixel size and keep `startup: false` unless the pack ships startup animation assets.
8. Run `node scripts/validate-pack.mjs <directory>` and `node scripts/preview-pack.mjs <directory>`.
9. Run `node scripts/pack-check.mjs <directory> --write --out <output-directory>`.
10. Report the directory, package name, and whether it is market-eligible. Do not run `npm publish`. An eligible name still needs a reviewed pull request to `wangmiaozero/pi-Harness-packages`.
