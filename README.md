[![Competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/candaraz/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/candaraz/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# PRICE CHECK — Black Friday deals, checked by hand

A static deal finder for Black Friday and Cyber Monday 2026. Every deal on the site was found in a published roundup that names its store (The Shortcut, Redmond Pie), its store link was followed and resolved to the store's own product page, and the card says when the price was checked and where it was read. Deals whose store link could not be found in a roundup were left out rather than guessed at.

Each card shows the product, its store, the sale price, the usual price, the discount, an honest verdict (All-time low, Strong deal, Fair price or Routine sale) with the evidence for it, and a deal score. Search, filter by category, store and minimum discount, and sort by deal score, discount or price — plus a "Same product, other stores" strip that puts the same product's prices at different stores side by side and marks the cheapest.

The site is plain files under `app/` with no build step and no network loads: open `app/index.html` or serve the folder with any static server (`node serve.ts`). Prices change; each card's check time is the moment its price was read.
