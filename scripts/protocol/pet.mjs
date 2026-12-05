/** Pet Pack checks used by Pi-Harness load and import (src/main/pet/pack.ts and registry.ts). */
export const MAX_CLIPS = 256
export const MAX_FRAMES_PER_CLIP = 1024
export const MAX_CLIP_NAME_LENGTH = 64
export const PET_SIZE_MIN = 96
export const PET_SIZE_MAX = 240
export const CLIP_LABEL_LOCALES = ['en-US', 'zh-CN', 'zh-TW', 'ja-JP', 'ko-KR', 'ru-RU', 'fr-FR', 'de-DE']
export const PACK_ID = /^[\w-]{1,64}$/
const CLIP_KEY = /^[\w][\w.-]*$/
const CLIP_DIR = /^(clips\/)?[\w][\w.-]*$/
const PREVIEW = /^[\w][\w.-]*\.(png|webp|jpe?g)$/

function plain(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isSafeClipKey(name) {
  return typeof name === 'string' && name.length > 0 && name.length <= MAX_CLIP_NAME_LENGTH && CLIP_KEY.test(name) && !name.includes('..')
}

function isSafeClipDir(name) {
  return typeof name === 'string' && name.length > 0 && name.length <= MAX_CLIP_NAME_LENGTH && CLIP_DIR.test(name) && !name.includes('..')
}

export function validatePetClip(name, raw) {
  if (!isSafeClipKey(name) || !plain(raw)) throw new Error(`Pet pack clip "${name}" has an unsafe or malformed entry`)
  const dir = typeof raw.dir === 'string' && raw.dir ? raw.dir : name
  if (!isSafeClipDir(dir)) throw new Error(`Pet pack clip "${name}" has an unsafe or malformed entry`)
  if (typeof raw.frames !== 'number' || !Number.isInteger(raw.frames) || raw.frames <= 0) {
    throw new Error(`Pet pack clip "${name}" has an invalid frame count`)
  }
  if (raw.frames > MAX_FRAMES_PER_CLIP) throw new Error(`Pet pack clip "${name}" exceeds the frame limit`)
  if (raw.frameDurationsMs !== undefined) {
    const durations = raw.frameDurationsMs
    if (
      !Array.isArray(durations) ||
      durations.length !== raw.frames ||
      durations.some((item) => typeof item !== 'number' || !Number.isFinite(item) || item < 16 || item > 10000)
    ) {
      throw new Error(`Pet pack clip "${name}" has invalid frame durations`)
    }
  }
  if (raw.labels !== undefined) {
    if (!plain(raw.labels)) throw new Error(`Pet pack clip "${name}" has invalid labels`)
    for (const [locale, label] of Object.entries(raw.labels)) {
      if (!CLIP_LABEL_LOCALES.includes(locale) || typeof label !== 'string' || !label.trim() || label.length > 100) {
        throw new Error(`Pet pack clip "${name}" has an invalid label: ${locale}`)
      }
    }
  }
  if (raw.group !== undefined && !isSafeClipKey(raw.group)) throw new Error(`Pet pack clip "${name}" has an invalid group`)
  return { ...raw, dir, frames: raw.frames, loop: raw.loop !== false }
}

export function validatePetPackManifest(value) {
  if (!plain(value)) throw new Error('Pet pack manifest must be an object')
  if (!plain(value.clips)) throw new Error('Pet pack manifest is missing clips')
  const keys = Object.keys(value.clips)
  if (!keys.length || keys.length > MAX_CLIPS) throw new Error('Pet pack has an invalid clip count')
  const clips = {}
  for (const [name, raw] of Object.entries(value.clips)) clips[name] = validatePetClip(name, raw)
  if (typeof value.baseWidth !== 'number' || value.baseWidth <= 0) throw new Error('Invalid pack baseWidth')
  if (typeof value.baseHeight !== 'number' || value.baseHeight <= 0) throw new Error('Invalid pack baseHeight')
  if (typeof value.fps !== 'number' || value.fps <= 0 || value.fps > 60) throw new Error('Invalid pack fps')
  for (const key of ['id', 'name', 'nameEn', 'author', 'version', 'license']) {
    if (typeof value[key] !== 'string' || !value[key]) throw new Error(`Pet pack manifest is missing "${key}"`)
  }
  if (!PACK_ID.test(value.id)) throw new Error(`Pet pack id "${value.id}" is not a valid pack id`)
  if (value.preview !== undefined && (typeof value.preview !== 'string' || !PREVIEW.test(value.preview))) {
    throw new Error('Pet pack manifest has an invalid "preview" entry')
  }
  if (value.defaultAnimation !== undefined) {
    if (!isSafeClipKey(value.defaultAnimation)) throw new Error('Pet pack manifest has an invalid "defaultAnimation" entry')
    if (!clips[value.defaultAnimation]) throw new Error('Pet pack defaultAnimation does not reference a declared clip')
  }
  // Pi-Harness import (registry validatePackResources) still rejects a pack without either.
  if (!clips.idle && !value.defaultAnimation) throw new Error('Pet pack has no idle or default animation')
  if (value.agentStateMapping !== undefined) {
    if (!plain(value.agentStateMapping)) throw new Error('Pet pack manifest has an invalid "agentStateMapping" entry')
    for (const [state, clip] of Object.entries(value.agentStateMapping)) {
      if (!isSafeClipKey(state) || !isSafeClipKey(clip) || !clips[clip]) {
        throw new Error(`Pet pack agentStateMapping entry "${state}" is invalid`)
      }
    }
  }
  if (value.recommendedSize !== undefined) {
    if (typeof value.recommendedSize !== 'number' || !Number.isFinite(value.recommendedSize)) {
      throw new Error('Pet pack manifest has an invalid "recommendedSize" entry')
    }
  }
  if (value.renderer !== undefined && value.renderer !== 'canvas') {
    throw new Error('Pet pack renderer must be "canvas" when set')
  }
  return { ...value, clips }
}

/** Pi-Harness clamps recommendedSize into this range and rounds it. */
export function effectiveRecommendedSize(manifest) {
  if (manifest.recommendedSize === undefined) return undefined
  return Math.round(Math.min(PET_SIZE_MAX, Math.max(PET_SIZE_MIN, manifest.recommendedSize)))
}

export function frameFileName(clipDir, index) {
  const name = clipDir.split('/').pop()
  return `${name}_${String(index + 1).padStart(3, '0')}.webp`
}
