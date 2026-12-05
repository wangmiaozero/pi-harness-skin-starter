/** Pet action (part) package checks, ported from Pi-Harness readClipPack and mergeClipDirectory. */
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { validatePetClip } from './pet.mjs'

const CLIP_NAME = /^[\w][\w.-]*$/

function plain(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function validateClipPackManifest(value) {
  if (!plain(value) || value.formatVersion !== 1 || !plain(value.clips)) {
    throw new Error('Action pack is missing clip-pack.json')
  }
  const names = Object.keys(value.clips)
  if (!names.length) throw new Error('clip-pack.json must declare at least one clip')
  const clips = {}
  for (const [name, clip] of Object.entries(value.clips)) {
    if (!CLIP_NAME.test(name) || !plain(clip)) throw new Error(`Invalid action clip: ${name}`)
    if (clip.dir !== `clips/${name}` || !Number.isInteger(clip.frames) || clip.frames < 1) {
      throw new Error(`Invalid action clip: ${name}`)
    }
    // The merged pet-pack.json is validated again on install, so every clip must also pass pet clip rules.
    clips[name] = validatePetClip(name, clip)
  }
  return { formatVersion: 1, clips }
}

export async function readClipPack(root) {
  let raw
  try {
    raw = JSON.parse(await readFile(path.join(root, 'clip-pack.json'), 'utf8'))
  } catch {
    throw new Error('Action pack is missing clip-pack.json')
  }
  const manifest = validateClipPackManifest(raw)
  const entries = await readdir(path.join(root, 'clips'), { withFileTypes: true }).catch(() => [])
  for (const entry of entries) {
    if (!entry.isDirectory() || !CLIP_NAME.test(entry.name)) {
      throw new Error(`Pet part clip "${entry.name}" is not a directory`)
    }
  }
  const onDisk = entries.map((entry) => entry.name)
  if (onDisk.length !== Object.keys(manifest.clips).length || onDisk.some((name) => !manifest.clips[name])) {
    throw new Error('Action pack clips do not match clip-pack.json')
  }
  return manifest
}
