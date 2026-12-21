// The page clock of a stepped take: it follows the real time until the take starts, then stands still and moves
// only when the recorder says so, one output frame at a time. Not Playwright's `page.clock`: that one runs a
// timer a Slint (wasm) app has already cancelled, which stops the app.

import type { Page } from 'playwright'

interface SteppedClock {
  freeze(): void
  advance(ms: number): Promise<void>
}

type ClockWindow = Window & { __clock: SteppedClock }

/** Before the page loads: its timers, animation frames, Date.now() and performance.now() come from one clock. */
export async function installSteppedClock(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const realNow = performance.now.bind(performance)
    const realSetTimeout = window.setTimeout.bind(window)
    const realFrame = window.requestAnimationFrame.bind(window)
    const epoch = Date.now() - realNow()
    const FRAME = 1000 / 60
    let now = realNow()
    let frozen = false
    let nextId = 1
    const jobs = new Map<number, { at: number; every?: number; run: () => void }>()

    // Half a frame of slack: rounding must never put the next frame at the current instant, which would never end.
    const nextFrame = () => (Math.floor(now / FRAME + 0.5) + 1) * FRAME

    const add = (at: number, run: () => void, every?: number) => {
      const id = nextId++
      jobs.set(id, { at, run, every })
      return id
    }
    const cancel = (id?: number) => {
      if (id !== undefined) jobs.delete(id)
    }
    const timer = (repeat: boolean) =>
      ((fn: (...a: unknown[]) => void, ms = 0, ...args: unknown[]) => {
        const wait = Math.max(1, Number(ms) || 0)
        return add(now + wait, () => fn(...args), repeat ? wait : undefined)
      }) as unknown as typeof window.setTimeout

    /** Runs what falls due up to `target`, in order, letting promises and messages settle after each. */
    const runTo = async (target: number) => {
      for (;;) {
        let next: number | undefined
        for (const [id, j] of jobs) if (j.at <= target && (next === undefined || j.at < (jobs.get(next)?.at ?? 0))) next = id
        const job = next === undefined ? undefined : jobs.get(next)
        if (next === undefined || !job) break
        now = Math.max(now, job.at)
        if (job.every) job.at += job.every
        else jobs.delete(next)
        job.run()
        await new Promise<void>((done) => realSetTimeout(done, 0))
      }
      now = Math.max(now, target)
    }

    window.setTimeout = timer(false)
    window.setInterval = timer(true) as unknown as typeof window.setInterval
    window.clearTimeout = cancel as typeof window.clearTimeout
    window.clearInterval = cancel as typeof window.clearInterval
    window.requestAnimationFrame = (fn) => add(nextFrame(), () => fn(now))
    window.cancelAnimationFrame = cancel
    performance.now = () => now
    Date.now = () => Math.floor(epoch + now)
    // Its delayed tasks would run on the real time.
    Object.defineProperty(window, 'scheduler', { value: undefined, configurable: true })

    const live = async () => {
      if (frozen) return
      await runTo(realNow())
      realFrame(live)
    }
    realFrame(live)
    ;(window as unknown as ClockWindow).__clock = {
      freeze: () => {
        frozen = true
      },
      advance: (ms) => runTo(now + ms),
    }
  })
}

export async function freezeClock(page: Page): Promise<void> {
  await page.evaluate(() => (window as unknown as ClockWindow).__clock.freeze())
}

export async function advanceClock(page: Page, ms: number): Promise<void> {
  await page.evaluate((step) => (window as unknown as ClockWindow).__clock.advance(step), ms)
}
