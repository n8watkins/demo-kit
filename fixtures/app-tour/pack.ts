// A desktop app's web demo pack, kept on disk so a take never needs the network: the app's real window
// (Slint, built for the browser from its source at each release) as published at demos.n8builds.dev.
// `ensurePack` downloads the newest release once (every file checked against the sha256 in its
// latest.json), into serve/<app>/<version>/, which is git-ignored; a take then serves it offline.

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const ORIGIN = 'https://demos.n8builds.dev'

export interface Pack {
  app: string
  version: string
  commit: string
  /** The pack's folder on the offline origin, ending in a slash: https://demos.n8builds.dev/<app>/<version>/ */
  base: string
  entry: string
  canvas: { width: number; height: number }
  scenes: { id: string; title: string }[]
}

interface Manifest {
  version: string
  path: string
  demo: {
    commit: string
    entry: string
    canvas: { width: number; maxHeight?: number; height?: number }
    scenes: { id: string; title: string }[]
    poster: { light: string; dark: string }
    files: { path: string; sha256: string }[]
  }
}

/** Downloads (once) and returns the app's newest pack. `serveRoot` is the folder served at https://demos.n8builds.dev. */
export async function ensurePack(serveRoot: string, app: string, fallbackHeight: number): Promise<Pack> {
  const res = await fetch(`${ORIGIN}/${app}/latest.json`, { headers: { Origin: 'https://n8builds.dev' } })
  if (!res.ok) throw new Error(`${app}/latest.json: ${res.status}`)
  const manifest = (await res.json()) as Manifest
  const { demo } = manifest
  const files = [...demo.files.map((f) => ({ path: f.path, sha256: f.sha256 })), { path: demo.poster.dark }, { path: demo.poster.light }] as {
    path: string
    sha256?: string
  }[]
  for (const f of files) {
    const target = join(serveRoot, manifest.path, f.path)
    if (existsSync(target)) continue
    const r = await fetch(`${ORIGIN}/${manifest.path}${f.path}`, { headers: { Origin: 'https://n8builds.dev' } })
    if (!r.ok) throw new Error(`${manifest.path}${f.path}: ${r.status}`)
    const bytes = Buffer.from(await r.arrayBuffer())
    if (f.sha256 && createHash('sha256').update(bytes).digest('hex') !== f.sha256) throw new Error(`${f.path}: sha256 differs from latest.json`)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, bytes)
  }
  // A pack the disk already has is still checked against its manifest.
  for (const f of demo.files) {
    const bytes = readFileSync(join(serveRoot, manifest.path, f.path))
    if (createHash('sha256').update(bytes).digest('hex') !== f.sha256)
      throw new Error(`${f.path}: the copy on disk differs from latest.json; delete it and re-run`)
  }
  return {
    app,
    version: manifest.version,
    commit: demo.commit,
    base: `${ORIGIN}/${manifest.path}`,
    entry: demo.entry,
    canvas: { width: demo.canvas.width, height: demo.canvas.maxHeight ?? demo.canvas.height ?? fallbackHeight },
    scenes: demo.scenes,
  }
}
