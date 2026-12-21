/*
Clip: Traybay - someone finds the app that is using too much memory and stops it
Where it plays: n8builds.dev, the Traybay card. The frame is the app's window and nothing else.
Length: about 22 s   Loop: yes (the app is started again, so it ends on the hub it opens on)
Build: Traybay's web demo pack as published at demos.n8builds.dev/traybay/latest.json (the real window built from
  n8watkins/traybay with Slint), checked against the sha256 in latest.json; dark look
Fixtures: fixtures/app-tour/serve/window/index.html (the canvas alone), the pack   Seed: none (the pack's own four sample apps)

| # | On screen (the app's own control, really clicked)   | What it does                                                 |
| 1 | the hub as it opens                                 | "Needs attention": Lead Scraper is over its 1 GB warning     |
| 2 | the Lead Scraper row                                | its card opens: 1.2 GB, over its warning                     |
| 3 | "Stop" in the card                                  | Stopping, then Stopped; the pill turns to Healthy, 721 MB    |
| 4 | "Start" in the card                                 | Starting, then running again                                 |
| 5 | "History"                                           | every app's memory and processor over 24 hours               |
| 6 | "7 days"                                            | the same over a week                                         |
| 7 | "Done"                                              | back to the hub                                              |
| 8 | the row again                                       | the card closes: the hub as it opened                        |

History comes after Start on purpose: the sample draws a stopped app's history as if it had been stopped for hours. And the card is
closed after History because closing it straight after a click leaves the app's keyboard focus ring on the row, into the loop's seam.
Camera: none. The window stays 380x400 through all of it (the take checks).
*/

import { appUse } from '../fixtures/app-tour/window.ts'

export default appUse({
  name: 'traybay-use',
  app: 'traybay',
  title: 'Traybay in use: the app over its memory warning stopped and started, then a week of history',
  notes: 'see the header comment',
  accent: '#3b82f6',
  window: { width: 380, height: 400 },
  home: { x: 232, y: 318 },
  async use({ take, click }) {
    await take.wait(1200)
    await click('Lead Scraper row', { x: 178, y: 119 }, { view: 'panel' })
    await take.wait(1300)
    await click('Stop', { x: 248, y: 165 }, { view: 'panel' })
    await take.wait(2500)
    take.poster()
    await click('Start', { x: 330, y: 156 }, { view: 'panel' })
    await take.wait(2100)
    await click('History', { x: 54, y: 381 }, { view: 'history' })
    await take.wait(1400)
    await click('7 days', { x: 328, y: 68 }, { view: 'history' })
    await take.wait(1600)
    await click('Done', { x: 236, y: 380 }, { view: 'panel' })
    await take.wait(300)
    await click('Lead Scraper row, close', { x: 178, y: 115 }, { view: 'hub' })
    await take.wait(200)
  },
})
