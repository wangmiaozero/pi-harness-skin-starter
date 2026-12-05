# @example/theme-minimal-theme

Independent theme pack. It does not depend on the Skin Starter directory.

**Pi-Harness shows a market theme only for its built-in styles.** This variant uses `office`. The app applies a variant when its `id` or `skinId` is a built-in style id, or when the pack `id` is that style's official pack id. Another id is valid in the manifest but is never shown. New styles are added only by Pi-Harness releases. See `docs/THEME_PACK.md` in the Skin Starter for the list.

`frameWidth` and `frameHeight` are the pixel size of the portrait. Replace the placeholder images and update both numbers. Color tokens still belong to Skin Protocol v1 and are imported with `pi-harness-skin.json`.

A package name under `@piharness` does not list the pack. Official packs are added by a reviewed pull request to `wangmiaozero/pi-Harness-packages`. Market accepts only:

`^@piharness/(theme|pet)-[a-z0-9][a-z0-9-]*$`

This package is an example package and is not an official market package.
