/*
Clip: Traybay - the hub, scene by scene
Where it plays: n8builds.dev, the Traybay card on the tight phone Loadout (/preview/tight, then the homepage), about 350 px wide
  at 2:1, cropped from the middle of the 16:10 frame (the Scribe tour's format)
Length: about 29 s   Loop: yes (it ends on the scene it opens on)
Build: Traybay's web demo pack as published at demos.n8builds.dev/traybay/latest.json (the real window built from
  n8watkins/traybay with Slint), downloaded once into fixtures/app-tour/serve/ and checked against the sha256 in latest.json; dark look
Fixtures: fixtures/app-tour/serve/stage/index.html (our own stage: the window beside the list of what it does), the pack
Seed: none. The window runs on the pack's own sample data (four made-up local apps).

| #  | Time    | On screen (action)                                    | Cursor                           | Camera (target, zoom)         | Hold  |
| 1  | 0-2.2   | the hub on its opening scene, the feature list        | rests in the gutter              | static, the whole page 1.28x  | 2.4 s |
| 2  | ~2      | "Cost per app" pressed: an app's panel                | glides to the item, dwell, press | static                        | 2.4 s |
| 3  | ~5.5    | "Status details"                                      | same                             | static                        | 2.4 s |
| 4  | ~9      | "Resource history"                                    | same                             | static                        | 2.4 s |
| 5  | ~12.5   | "A memory warning"                                    | same                             | static                        | 2.4 s |
| 6  | ~16     | "An app that failed"                                  | same                             | static                        | 2.4 s |
| 7  | ~19.5   | "Updates itself"                                      | same                             | static                        | 2.4 s |
| 8  | ~23     | "One hub" pressed again: back to the opening scene     | glides, press, then rests aside  | static                        | 0.7 s |

Camera: none. The window is 380x400 and fits the card's 2:1 band whole, so the page is recorded at 1000x625 and shown at its
fill scale (1.28x): the frame is the page, with nothing cropped and nothing panning between presses (the playbook's camera moves
are for a page too big for its frame).
Readability check: the clip is shown about 350 px wide, so the window's own text cannot be read on the card and the clip does not
rely on it. What a viewer reads is the list: titles are 20 css px at 1.28x (about 7 px on the card; 14 px or more on the
homepage's wider card). The scenes are the pack's own ids (latest.json `scenes`); only `set_scene` drives the window.
*/

import { appTour } from '../fixtures/app-tour/tour.ts'

export default appTour({
  name: 'traybay-tour',
  app: 'traybay',
  title: 'Traybay, its hub scene by scene',
  notes: 'see the header comment',
  accent: '#22d3ee',
  fallbackHeight: 400,
  viewport: { width: 1000, height: 625 },
  base: [1.2, 1.2],
  wideList: true,
  items: [
    { id: 'hub', title: 'One hub', detail: 'Your local apps together, each still running on its own' },
    { id: 'panel', title: 'Cost per app', detail: 'Memory and CPU for each app, not the whole PC' },
    { id: 'details', title: 'Status details', detail: 'What each app reports about itself' },
    { id: 'history', title: 'Resource history', detail: 'How an app used memory and CPU over time' },
    { id: 'warning', title: 'A memory warning', detail: 'An app over its memory limit is flagged' },
    { id: 'trouble', title: 'An app that failed', detail: 'Its status report says what went wrong' },
    { id: 'update', title: 'Updates itself', detail: 'Installs at the next start, never while running; or Ask me, or Off' },
  ],
})
