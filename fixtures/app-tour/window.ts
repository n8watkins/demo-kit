// A clip of a desktop app being used, shared by storyboards/pulse-use.ts and storyboards/traybay-use.ts: the
// page is only the app's real window (its web demo pack, served offline), the video frame is that window edge
// to edge, and the real mouse clicks the app's own controls. Nothing on camera calls set_scene().

import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Page } from 'playwright'
import { offline, serveDir } from '../../src/record/routes.ts'
import type { Take } from '../../src/record/take.ts'
import { defineStoryboard, type Storyboard } from '../../src/storyboard.ts'
import type { Point } from '../../src/types.ts'
import { ensurePack } from './pack.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const SERVE = resolve(HERE, 'serve')
const ORIGIN = 'https://demos.n8builds.dev'

/**
 * The window's own color in the dark look, behind its rounded corners (Pulse's are transparent). Record with WINDOW_BACKDROP=#ff00ff to
 * prove a take is app pixels to every edge: anything magenta in its frames is page.
 */
const WINDOW_COLOR = process.env.WINDOW_BACKDROP ?? '#0d0f0e'

/** What the pack says about itself on its canvas (`data-` attributes), without the `data-`. */
export type AppState = Record<string, string>

export interface Use {
  take: Take
  /** Glides to a point in the window (its own px), clicks it, and fails the take unless the app then says `want`. */
  click(name: string, at: Point, want?: AppState): Promise<void>
}

export interface AppUse {
  name: string
  app: 'pulse' | 'traybay'
  title: string
  notes: string
  accent: string
  /** The window's own size. The take fails if the app ever takes another one, which would leave empty space in the frame. */
  window: { width: number; height: number }
  /** Where the cursor waits at the start and comes back to at the end. */
  home: Point
  use(u: Use): Promise<void>
}

async function expectState(page: Page, name: string, want: AppState): Promise<void> {
  try {
    await page.waitForFunction(
      (w) => {
        const d = document.getElementById('canvas')?.dataset
        return Object.entries(w).every(([k, v]) => d?.[k] === v)
      },
      want,
      { timeout: 2000 },
    )
  } catch {
    const have = await page.evaluate(() => ({ ...document.getElementById('canvas')?.dataset }))
    throw new Error(`${name}: wanted ${JSON.stringify(want)}, the app says ${JSON.stringify(have)}`)
  }
}

async function expectSize(page: Page, name: string, size: { width: number; height: number }): Promise<void> {
  const have = await page.evaluate(() => {
    const b = document.getElementById('canvas')?.getBoundingClientRect()
    return { x: b?.x, y: b?.y, width: b?.width, height: b?.height }
  })
  if (have.x || have.y || have.width !== size.width || have.height !== size.height)
    throw new Error(`${name}: the window is ${JSON.stringify(have)}, not the frame's ${size.width}x${size.height}`)
}

export function appUse(a: AppUse): Storyboard {
  return defineStoryboard({
    name: a.name,
    title: a.title,
    notes: a.notes,
    accent: a.accent,
    colorScheme: 'dark',
    outputs: ['window'],
    viewport: a.window,
    scale: 3,
    stepped: true,

    async setup({ context, page }) {
      const pack = await ensurePack(SERVE, a.app, a.window.height)
      console.log(`${a.app} pack ${pack.version} (${pack.commit.slice(0, 8)})`)
      await offline(context)
      await serveDir(context, ORIGIN, SERVE)
      await page.addInitScript(
        (app) => {
          ;(window as unknown as { __app: unknown }).__app = app
        },
        { base: pack.base, entry: pack.entry, look: 'dark', background: WINDOW_COLOR },
      )
      await page.goto(`${ORIGIN}/window/`, { waitUntil: 'load' })
      await page.waitForFunction(() => {
        const w = window as unknown as { __stageError?: string }
        return w.__stageError || document.getElementById('canvas')?.dataset.ready === 'true'
      })
      const error = await page.evaluate(() => (window as unknown as { __stageError?: string }).__stageError)
      if (error) throw new Error(`the ${a.app} window did not start: ${error}`)
      await expectState(page, 'the look', { look: 'dark' })
      await page.waitForTimeout(800)
    },

    async run(take, { page }) {
      await take.start({ cursor: a.home })
      // The poster is the opening frame, so the page does not jump when the clip starts over it.
      take.poster()
      await a.use({
        take,
        async click(name, at, want) {
          await take.press(at, { name, frame: false })
          if (want) await expectState(page, name, want)
          await expectSize(page, name, a.window)
        },
      })
      // The cursor goes back to where it started, so the loop's seam joins two matching frames.
      await take.rest(a.home)
      await take.end(1100)
    },
  })
}
