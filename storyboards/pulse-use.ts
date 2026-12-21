/*
Clip: Pulse - someone checks what is using their PC
Where it plays: n8builds.dev, the Pulse card. The frame is the app's window and nothing else.
Length: about 24 s   Loop: yes (it ends on the panel it opens on)
Build: Pulse's web demo pack as published at demos.n8builds.dev/pulse/latest.json (the real window built from n8watkins/pulse
  with Slint), checked against the sha256 in latest.json; dark look
Fixtures: fixtures/app-tour/serve/window/index.html (the canvas alone), the pack   Seed: none (the pack's own sample readings)

| #  | On screen (the app's own control, really clicked)       | What it does                                         |
| 1  | the panel as it opens                                   | live readings                                        |
| 2  | the Memory tile                                         | its card opens: the last hour, what grew most         |
| 3  | "24 hours" in the card                                  | the graph shows the day                              |
| 4  | the Memory tile again                                   | the card closes                                      |
| 5  | "Processor" beside Top apps                             | the list sorts by processor                          |
| 6  | "Memory" beside Top apps                                | and back                                             |
| 7  | the WSL (Linux) row                                     | its limits and the coding agents running inside      |
| 8  | "Drive D: almost full" in the title row                 | the problem, in words                                |
| 9  | "Open Drives"                                           | the Drives card, D: in orange                        |
| 10 | drive D: in the card                                    | the graph and speeds switch to D:                    |
| 11 | the Drive tile                                          | the card closes: the panel as it opened              |

Camera: none. The window stays 380x620 through all of it (the take checks).
*/

import { appUse } from '../fixtures/app-tour/window.ts'

export default appUse({
  name: 'pulse-use',
  app: 'pulse',
  title: 'Pulse in use: memory over a day, top apps, WSL and a drive that is almost full',
  notes: 'see the header comment',
  accent: '#a78bfa',
  window: { width: 380, height: 620 },
  home: { x: 214, y: 330 },
  async use({ take, click }) {
    await take.wait(900)
    await click('Memory tile', { x: 322, y: 88 }, { card: 'memory' })
    await take.wait(1200)
    await click('24 hours', { x: 185, y: 203 }, { card: 'memory' })
    await take.wait(1500)
    await click('Memory tile, close', { x: 322, y: 88 }, { card: '' })
    await take.wait(100)
    await click('Top apps by processor', { x: 354, y: 196 })
    await take.wait(1200)
    await click('Top apps by memory', { x: 274, y: 196 })
    await take.wait(200)
    await click('WSL row', { x: 240, y: 219 }, { card: 'wsl' })
    await take.wait(2200)
    await click('alert', { x: 226, y: 29 }, { alerts: 'true' })
    await take.wait(1200)
    await click('Open Drives', { x: 326, y: 112 }, { card: 'drives', alerts: 'false' })
    await take.wait(1000)
    await click('drive D:', { x: 172, y: 465 }, { card: 'drives' })
    await take.wait(1400)
    await click('Drive tile, close', { x: 222, y: 524 }, { card: '' })
    await take.wait(200)
  },
})
