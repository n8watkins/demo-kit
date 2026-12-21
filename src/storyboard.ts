// The storyboard API: one file per product in storyboards/, e.g.
// storyboards/test-page.ts. A storyboard says what to load, how to set up the
// network and demo data (off camera), and what happens on camera.

import type { BrowserContext, Page, Worker } from 'playwright'
import type { Expectation } from './preflight.ts'
import type { Take } from './record/take.ts'

export interface SetupContext {
  context: BrowserContext
  page: Page
  /** The extension's service worker, when the storyboard loads an extension. */
  worker?: Worker
  extensionId?: string
  /** Resolves a path relative to the storyboard file (and expands ~). */
  resolve(path: string): string
}

export interface Storyboard {
  /** Short id, used for take folders and usage rows. */
  name: string
  /** What the clip shows, in one line. */
  title: string
  /** The storyboard table (see the playbook's template), for people reading the file. */
  notes?: string
  /** CSS px (default 1280x800). */
  viewport?: { width: number; height: number }
  /** Device scale factor (default 2). */
  scale?: number
  colorScheme?: 'light' | 'dark'
  /** Px the desktop cut is shown at, for the readability zoom (default 640, a homepage card). */
  displayWidth?: number
  /**
   * The desktop cut's wide-framing zoom range, output px per CSS px (the profile's is 1.15-1.3). For a window taller than
   * the frame's visible band, e.g. a 620 px panel on a card that crops 16:10 to 2:1: record a larger viewport and
   * frame it at 0.8-1.0, so the whole window is in the shot. Text zoom (readability) is unaffected.
   */
  base?: [number, number]
  /**
   * Record on the page's clock, held still and moved one output frame at a time, with every frame captured: the page's animations are
   * smooth however busy the machine is. Only for a page whose motion comes from timers and requestAnimationFrame.
   */
  stepped?: boolean
  /** Click ripple colour: the product's accent. */
  accent?: string
  /**
   * Cuts to render (default desktop and phone). `window` is the whole viewport edge to edge with no camera, at viewport x scale
   * pixels: for a page that is only an app's window.
   */
  outputs?: Array<'desktop' | 'phone' | 'window'>
  /** The unpacked extension to load, and the git ref its build must match. */
  extension?: {
    path: string
    expect?: Expectation
  }
  /** Off camera: routes, fixtures, seeded storage, warm-ups, and opening the page. */
  setup?(ctx: SetupContext): Promise<void>
  /** On camera. Call take.start() first and take.end() last. */
  run(take: Take, ctx: SetupContext): Promise<void>
}

export function defineStoryboard(s: Storyboard): Storyboard {
  return s
}
