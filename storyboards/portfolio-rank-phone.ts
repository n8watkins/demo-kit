/*
Clip: Portfolio Rank on a phone - the same two picks as portfolio-rank.ts, on the site's own phone layout,
where each portfolio shows its phone screenshot. Its page is scrolled to the face-off before the take, and stays there.
*/

import { defineStoryboard } from '../src/storyboard.ts'
import { openFaceOff, picturesLoaded, twoPicks } from './portfolio-rank.ts'

export default defineStoryboard({
  name: 'portfolio-rank-phone',
  title: 'Portfolio Rank on a phone: pick the better of two portfolios',
  viewport: { width: 390, height: 760 },
  displayWidth: 390,
  accent: '#fbbf24',
  colorScheme: 'dark',
  outputs: ['phone'],
  async setup(context) {
    await openFaceOff(context)
    // After a vote the site scrolls until Next pair has room under it. It's in view here already, and a take can't scroll.
    await context.page.addStyleTag({ content: 'html{scroll-padding:0!important}button{scroll-margin:0!important}' })
    await context.page.evaluate(() => {
      // The question just under the site's 64 px header.
      const question = [...document.querySelectorAll('h1, h2')].find((h) => h.textContent?.includes('Which one'))
      if (!question) throw new Error('No face-off question on the page')
      window.scrollTo({ top: question.getBoundingClientRect().top + window.scrollY - 76, behavior: 'instant' })
    })
    await picturesLoaded(context.page)
  },
  async run(take, { page }) {
    await twoPicks(take, page, { cards: { x: 0, y: 0, w: 390, h: 760 }, between: { x: 195, y: 660 } })
  },
})
