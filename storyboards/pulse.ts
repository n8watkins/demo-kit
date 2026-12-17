/*
Clip: Pulse - the tray panel, scene by scene
Where it plays: n8builds.dev, the Pulse card on the tight phone Loadout (/preview/tight, then the homepage), about 350 px wide
  at 2:1, cropped from the middle of the 16:10 frame (the Scribe tour's format)
Length: about 29 s   Loop: yes (it ends on the scene it opens on)
Build: Pulse's web demo pack as published at demos.n8builds.dev/pulse/latest.json (the real window built from n8watkins/pulse
  with Slint), downloaded once into fixtures/app-tour/serve/ and checked against the sha256 in latest.json; dark look
Fixtures: fixtures/app-tour/serve/stage/index.html (our own stage: the window beside the list of what it does), the pack
Seed: none. The window runs on the pack's own sample data (no real PC, drives or sessions).

| #  | Time    | On screen (action)                                   | Cursor                          | Camera (target, zoom)            | Hold  |
| 1  | 0-2.2   | the panel on its opening scene, the feature list      | rests top right of the list     | static, whole page 0.89x | 2.2 s |
| 2  | ~2.2    | "History per tile" pressed: a tile's history opens   | glides to the item, dwell, press | static                           | 2.4 s |
| 3  | ~5.5    | "WSL card": limits, agent sessions, dev servers      | same                            | static                           | 2.4 s |
| 4  | ~8.8    | "Alerts on the title row"                            | same                            | static                           | 2.4 s |
| 5  | ~12     | "Pin the drives you want"                            | same                            | static                           | 2.4 s |
| 6  | ~15.5   | "Settings" (the pack's `update` scene)              | same                            | static                           | 2.4 s |
| 7  | ~19     | "Expanded or compact": the compact panel             | same                            | static                           | 2.4 s |
| 8  | ~22.5   | "Live tiles" pressed again: back to the opening scene | glides, press, then rests aside | static                            | 1.2 s |

Camera: none. The panel is 620 px tall and the card shows the middle 2:1 of the frame (80% of its height), so the page is recorded
at 1440x900 and shown at its fill scale (0.89x): the whole window and its list inside the band, nothing cropped, nothing panning
between presses (storyboard `base` overrides the planner's 1.15-1.3 range for this tall window).
Readability check: the clip is shown about 350 px wide, so the window's own 13 px text cannot be read on the card and the clip does
not rely on it. What a viewer reads is the list: titles are 27 css px at 0.89x (24 px out, about 7 px on the card; 14 px or more on a
wider card). The scenes are the pack's own ids (latest.json `scenes`); only `set_scene` drives the window.
*/

import { appTour } from '../fixtures/app-tour/tour.ts'

export default appTour({
  name: 'pulse-tour',
  app: 'pulse',
  title: 'Pulse, its tray panel scene by scene',
  notes: 'see the header comment',
  accent: '#22d3ee',
  fallbackHeight: 620,
  // The panel is 620 px tall and the card shows the middle 2:1 of the frame (80% of its height), so the shot is the whole
  // 1440x900 page at 0.89x, with no camera move: the window and its list in the band, nothing cropped.
  viewport: { width: 1440, height: 900 },
  base: [0.8, 0.8],
  items: [
    { id: 'panel', title: 'Live tiles', detail: 'Processor, memory, graphics, drives and network' },
    { id: 'history', title: 'History per tile', detail: '3 minutes, 1 hour or 24 hours' },
    { id: 'wsl', title: 'WSL card', detail: 'Limits, agent sessions and dev servers' },
    { id: 'alerts', title: 'Alerts on the title row', detail: 'Memory or a drive nearly full, or drive errors' },
    { id: 'pins', title: 'Pin the drives you want', detail: 'Starred drives take turns on their tile' },
    // The pack's `update` scene (0.9.1) opens Settings with the update row scrolled out of view, so the item says what is on screen.
    { id: 'update', title: 'Settings', detail: 'Theme, start with Windows, refresh rate and view' },
    { id: 'compact', title: 'Expanded or compact', detail: 'Light or dark, one click or Alt+Shift+P' },
  ],
})
