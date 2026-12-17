// One tour clip of a desktop app, shared by storyboards/pulse.ts and storyboards/traybay.ts: the app's real
// window (its web demo pack, served offline) beside a list of what it does, and a cursor that presses each
// item in turn, playing that scene in the window through the pack's own set_scene().

import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { offline, serveDir } from '../../src/record/routes.ts'
import { defineStoryboard, type Storyboard } from '../../src/storyboard.ts'
import { ensurePack } from './pack.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const SERVE = resolve(HERE, 'serve')
const ORIGIN = 'https://demos.n8builds.dev'

export interface TourItem {
  /** The pack's scene id (its latest.json `scenes`). */
  id: string
  title: string
  detail: string
}

export interface AppTour {
  name: string
  app: 'pulse' | 'traybay'
  title: string
  notes: string
  accent: string
  /** The window's height when the pack states none (its width is always stated). */
  fallbackHeight: number
  /** The recording's CSS viewport (default 1280x800); a window taller than the 2:1 band of the card needs a larger one. */
  viewport?: { width: number; height: number }
  /** Gives the list 52% of the page instead of 44%, for a long line in it (Traybay's update policy). */
  wideList?: boolean
  /** The wide shot's zoom range (storyboard `base`). */
  base?: [number, number]
  /** The scenes in the order they are pressed; the first is the one the window opens on, and the last returns to it, so the loop is seamless. */
  items: TourItem[]
  /** How long each scene stays on screen after its press, ms. */
  dwellMs?: number
  /** First hold on the opening scene, ms. */
  openMs?: number
}

export function appTour(t: AppTour): Storyboard {
  return defineStoryboard({
    name: t.name,
    title: t.title,
    notes: t.notes,
    // Shown at the phone card's width (90vw of a 390 px screen), cropped to 2:1 from the middle.
    displayWidth: 350,
    accent: t.accent,
    colorScheme: 'dark',
    outputs: ['desktop'],
    viewport: t.viewport,
    base: t.base,

    async setup({ context, page }) {
      const pack = await ensurePack(SERVE, t.app, t.fallbackHeight)
      await offline(context)
      await serveDir(context, ORIGIN, SERVE)
      await page.addInitScript(
        (tour) => {
          ;(window as unknown as { __tour: unknown }).__tour = tour
        },
        {
          base: pack.base,
          entry: pack.entry,
          width: pack.canvas.width,
          height: pack.canvas.height,
          look: 'dark',
          items: t.items,
          wideList: t.wideList,
          f: (t.viewport?.width ?? 1280) / 1280,
        },
      )
      const missing = t.items.filter((i) => !pack.scenes.some((s) => s.id === i.id))
      if (missing.length) throw new Error(`${t.app} ${pack.version} has no scene ${missing.map((m) => m.id).join(', ')}`)
      console.log(`${t.app} pack ${pack.version} (${pack.commit.slice(0, 8)})`)
      await page.goto(`${ORIGIN}/stage/`, { waitUntil: 'load' })
      await page.waitForFunction(() => {
        const w = window as unknown as { __stageReady?: boolean; __stageError?: string }
        return w.__stageReady || w.__stageError
      })
      const error = await page.evaluate(() => (window as unknown as { __stageError?: string }).__stageError)
      if (error) throw new Error(`the ${t.app} window did not start: ${error}`)
      await page.evaluate(() => document.fonts.ready)
      // The window's first frame drawn in the dark look.
      await page.waitForFunction(() => document.getElementById('canvas')?.dataset.ready === 'true')
      await page.waitForTimeout(800)
    },

    async run(take, { page }) {
      const item = (id: string) => page.locator(`button[data-scene="${id}"]`)
      const press = async (id: string) => {
        // The empty right-hand end of the item, clear of its text.
        const b = await take.box(item(id))
        await take.press({ x: b.x + b.w - 70 * (t.viewport ? t.viewport.width / 1280 : 1), y: b.y + b.h / 2 }, { name: id, frame: false })
      }
      const { width: W, height: H } = t.viewport ?? { width: 1280, height: 800 }
      await take.start({ cursor: { x: W * 0.425, y: H * 0.3 } })
      // The cursor waits in the gutter between the window and the list.
      // The window and its list together: the wide shot the clip opens and closes on.
      await take.focus('stage', { x: W * 0.05, y: H * 0.05, w: W * 0.9, h: H * 0.9 }, { kind: 'context' })
      await take.wait(t.openMs ?? 2200)
      for (const i of t.items.slice(1)) {
        await press(i.id)
        await take.wait(t.dwellMs ?? 2400)
      }
      // Back to the opening scene, so the loop's seam joins two identical frames.
      await press(t.items[0].id)
      await take.rest({ x: W * 0.425, y: H * 0.3 })
      await take.wait(700)
      await take.end()
    },
  })
}
