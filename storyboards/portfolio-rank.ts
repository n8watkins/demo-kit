/*
Clip: Portfolio Rank - a guest picks the better of two developer portfolios, twice
Where it plays: n8builds.dev, the homepage's Featured card (about 560 px wide) and its build page
Length: about 10 s   Loop: yes
Build: the live app, https://portfoliorank.dev/play (n8watkins/portfolio-rank@origin/main), signed out, dark
Fixtures: fixtures/portfolio-rank/pairs.json, pairs the live face-off dealt on 2026-12-30, as it sent them.
  Their screenshots and every other part of the page come from the live site.
Votes: answered here, in the browser, as the site answers a guest's practice vote, so a take casts none.

| # | Time    | On screen (action)                          | Cursor                          | Camera (target, zoom)            | Hold  |
| 1 | 0-2.4   | two portfolios side by side                 | rests between and under them    | both portfolios, 1.15x           | 2.4 s |
| 2 | 2.4-5   | the right one is picked: it pops, shares show | glides to it, dwell, press    | holds                            | 1.6 s |
| 3 | 5-7     | Next pair is pressed, two new ones are dealt | glides to the button, press    | holds                            | 1.3 s |
| 4 | 7-10    | the right one is picked                     | glides to it, press             | holds                            | 1.8 s |
| 5 | end     | the result                                  | rests aside                     | the opening framing              | 1.0 s |

The camera stays still: a face-off is about both sides, so neither may leave the picture. The page is 1113x696 for
that, just what the 1.15x base zoom shows, so there is nowhere to pan to.

Readability check: the clip is about the two pictures; the names are 16 px, shown at about 8 px on the card
and in full on the build page's stage. No text has to be read to follow it.
portfolio-rank-phone.ts is the same on the site's own phone layout.
*/

import { readFileSync } from 'node:fs'
import type { BrowserContext, Page } from 'playwright'
import { offline } from '../src/record/routes.ts'
import type { Take } from '../src/record/take.ts'
import { defineStoryboard, type SetupContext } from '../src/storyboard.ts'

const ORIGIN = 'https://portfoliorank.dev'

interface Entry {
  name: string
  url: string
  elo: number
  votes: number
  shot: string
}
type Pair = { a: Entry; b: Entry }

/** Deals the fixture's pairs in order, and answers each vote as the site answers a guest's practice vote. */
async function dealPairs(context: BrowserContext, pairs: Pair[]) {
  let dealt = 0
  let votes = 0
  await context.route(`${ORIGIN}/api/**`, (route) => {
    const request = route.request()
    if (new URL(request.url()).pathname !== '/api/rank') return request.method() === 'GET' ? route.continue() : route.abort()
    if (request.method() === 'GET') {
      const pair = pairs[dealt++ % pairs.length]
      return route.fulfill({
        json: { ...pair, token: `take-${dealt}`, rater: { signedIn: false, login: null, anonVotesUsed: votes, anonVoteLimit: 10, stars: 0 } },
      })
    }
    votes++
    return route.fulfill({ json: { ok: true, official: false, anonVotesUsed: votes } })
  })
}

export async function openFaceOff({ context, page, resolve }: SetupContext) {
  await offline(context, [ORIGIN])
  const pairs = JSON.parse(readFileSync(resolve('../fixtures/portfolio-rank/pairs.json'), 'utf8')) as Pair[]
  await dealPairs(context, pairs)
  // Both pairs' pictures are in the cache before the take.
  for (const file of ['hero.jpg', 'mobile.jpg'])
    for (const { a, b } of pairs) for (const e of [a, b]) await context.request.get(ORIGIN + e.shot.replace('?', `/${file}?`)).catch(() => {})
  await page.goto(`${ORIGIN}/play`, { waitUntil: 'load' })
  const card = page.getByRole('button', { name: /^Pick / })
  await card.nth(1).waitFor()
  await page.getByRole('button', { name: 'Dismiss' }).click()
  await page.evaluate(() => document.fonts.ready)
  await picturesLoaded(page)
}

export async function picturesLoaded(page: Page) {
  await page.waitForFunction(() => {
    const pictures = [...document.querySelectorAll<HTMLImageElement>('button[aria-label^="Pick "] img')]
    return pictures.length === 2 && pictures.every((i) => i.complete && i.naturalWidth > 0)
  })
}

/** Picks one, looks at the result, deals the next pair and picks one of those. */
export async function twoPicks(take: Take, page: Page, points: { cards: { x: number; y: number; w: number; h: number }; between: { x: number; y: number } }) {
  // Every press keeps the same framing, both portfolios in it.
  const frame = points.cards
  const right = page.getByRole('button', { name: /^Pick / }).nth(1)
  await take.start({ cursor: points.between })
  await take.focus('face-off', points.cards, { kind: 'context' })
  // The still shows the question with both portfolios bright, not a result dimmed for its pick.
  await take.wait(1000)
  await take.poster()
  await take.wait(1000)

  await take.press(right, { name: 'first pick', frame })
  await take.wait(1500)

  await take.press(page.getByRole('button', { name: /Next pair/ }), { name: 'next', frame })
  await picturesLoaded(page)
  await take.wait(1100)

  await take.press(right, { name: 'second pick', frame })
  await take.wait(700)
  await take.rest(points.between)
  await take.wait(1200)
  await take.end()
}

export default defineStoryboard({
  name: 'portfolio-rank',
  title: 'Portfolio Rank: pick the better of two portfolios',
  viewport: { width: 1113, height: 696 },
  displayWidth: 560,
  accent: '#fbbf24',
  colorScheme: 'dark',
  outputs: ['desktop'],
  setup: openFaceOff,
  async run(take, { page }) {
    await twoPicks(take, page, { cards: { x: 0, y: 0, w: 1113, h: 696 }, between: { x: 556, y: 640 } })
  },
})
