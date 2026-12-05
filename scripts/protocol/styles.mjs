/**
 * Built-in Pi-Harness mascot styles (MASCOT_STYLES without `none`) and the
 * official theme pack id each style loads (THEME_PACK_BY_STYLE).
 * A theme pack can only restyle these ids; new styles ship with app releases.
 * `cssImages` lists the scene and preview variables the app stylesheet reads.
 */
export const BUILT_IN_STYLES = [
  { id: 'maidWhite', pack: 'maid-white', cssImages: ['--market-scene-maid-white', '--market-preview-maid-white'] },
  { id: 'office', pack: 'office', cssImages: ['--market-scene-office', '--market-preview-office'] },
  { id: 'starshipCockpit', pack: 'starship', cssImages: ['--market-starship-interior', '--market-preview-starship'] },
  { id: 'noirScholar', pack: 'noir-scholar', cssImages: ['--market-scene-noir', '--market-preview-noir'] },
  { id: 'moonlitMaid', pack: 'moonlit-maid', cssImages: ['--market-scene-moonlit', '--market-preview-moonlit'] },
  { id: 'mingSnow', pack: 'ming-snow', cssImages: ['--market-scene-ming-snow', '--market-preview-ming-snow'] },
  { id: 'zhangJuzhengSnow', pack: 'zhang-juzheng', cssImages: ['--market-scene-zhang', '--market-preview-zhang'] },
  { id: 'mingMoon', pack: 'ming-moon', cssImages: ['--market-scene-ming-moon', '--market-preview-ming-moon'] },
  { id: 'ropeWhale', pack: 'deepseek', cssImages: [] },
  { id: 'ropePhoebe', pack: 'phoebe', cssImages: [] },
  { id: 'ropeClaude', pack: 'claude', cssImages: [] },
  { id: 'ropeDeepseek', pack: 'deepseek', cssImages: [] },
  { id: 'deepseekPoster', pack: 'deepseek', cssImages: ['--market-scene-deepseek-poster', '--market-preview-deepseek-poster'] },
  { id: 'deepseekDream', pack: 'deepseek', cssImages: ['--market-scene-deepseek-dream', '--market-preview-deepseek-dream'] },
  { id: 'ropeGemini', pack: 'gemini', cssImages: [] },
  { id: 'ropeGpt', pack: 'gpt', cssImages: [] },
  { id: 'ropeGlm', pack: 'glm', cssImages: [] },
  { id: 'ropeGrok', pack: 'grok', cssImages: [] },
  { id: 'ropeKimi', pack: 'kimi', cssImages: [] },
  { id: 'ropeQwen', pack: 'qwen', cssImages: [] },
  {
    id: 'christmasSnowman',
    pack: 'christmas',
    cssImages: [
      '--market-christmas-sky',
      '--market-christmas-aurora',
      '--market-christmas-hills',
      '--market-christmas-sleigh',
      '--market-christmas-hero'
    ]
  }
]

export function builtInStyle(id) {
  return BUILT_IN_STYLES.find((style) => style.id === id) ?? null
}

/** Pi-Harness applies a variant only when its id or skinId is a built-in style, or the pack id is that style's pack. */
export function themeTargetsBuiltInStyle(manifest) {
  return manifest.variants.some((variant) =>
    BUILT_IN_STYLES.some((style) => style.id === variant.id || style.id === variant.skinId || style.pack === manifest.id)
  )
}
