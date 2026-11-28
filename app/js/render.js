// HTML builders for PRICE CHECK: one deal card, the results grid, and the compare strip. Every string from the data
// goes through escape() before it reaches the page.

import { formatChecked, formatPrice } from './format.js';
import { discountPct, dealScore } from './filters.js';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

const VERDICT_CLASS = {
  'All-time low': 'pill-low',
  'Strong deal': 'pill-strong',
  'Fair price': 'pill-fair',
  'Routine sale': 'pill-routine',
};

const storeClass = (store) => `store-${store.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

export function cardHtml(deal) {
  const pct = discountPct(deal);
  const score = dealScore(deal);
  const verdictClass = VERDICT_CLASS[deal.verdict] ?? 'pill-fair';
  return `<article class="card" data-score="${score}">
  <div class="card-head">
    <span class="store ${storeClass(deal.store)}">${escapeHtml(deal.store)}</span>
    <span class="pct">−${pct}%</span>
  </div>
  <h3 class="product">${escapeHtml(deal.product)}</h3>
  <p class="price-row"><span class="price">${formatPrice(deal.saleCents)}</span><s class="was">${formatPrice(deal.usualCents)}</s></p>
  <p class="verdict"><span class="pill ${verdictClass}">${escapeHtml(deal.verdict)}</span><span class="evidence">${escapeHtml(deal.evidence)}</span></p>
  <div class="card-meta">
    <span class="score" title="Discount percent, adjusted for the verdict"><strong>${score}</strong> deal score</span>
    <span class="checked">${escapeHtml(formatChecked(deal.checkedAt))} · via ${escapeHtml(deal.source)}</span>
  </div>
  <a class="buy" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${escapeHtml(deal.store)} →</a>
</article>`;
}

export function gridHtml(deals) {
  if (deals.length === 0) {
    return '<p class="empty">No deal matches those filters. Widen the search or lower the minimum discount.</p>';
  }
  return deals.map(cardHtml).join('\n');
}

export function categoryChipsHtml(list, active) {
  const chip = (value, label) =>
    `<button type="button" class="chip${value === active ? ' is-active' : ''}" data-category="${escapeHtml(value)}" aria-pressed="${value === active}">${escapeHtml(label)}</button>`;
  return [chip('All', 'All')].concat(list.map((category) => chip(category, category))).join('');
}

export function storeOptionsHtml(list, active) {
  return ['<option value="All">All stores</option>']
    .concat(list.map((store) => `<option value="${escapeHtml(store)}"${store === active ? ' selected' : ''}>${escapeHtml(store)}</option>`))
    .join('');
}

export function selectOptionsHtml(options, active, valueKey) {
  return options
    .map((option) => {
      const value = valueKey ? option[valueKey] : option.value;
      const selected = String(value) === String(active) ? ' selected' : '';
      return `<option value="${escapeHtml(value)}"${selected}>${escapeHtml(option.label)}</option>`;
    })
    .join('');
}

// Groups the products that show up at more than one store, cheapest first, with the cheapest marked.
export function compareHtml(deals, otherPrices = []) {
  const groups = new Map();
  const add = (entry) => {
    if (!groups.has(entry.product)) groups.set(entry.product, []);
    groups.get(entry.product).push(entry);
  };
  for (const deal of deals) {
    add({ product: deal.product, store: deal.store, saleCents: deal.saleCents, url: deal.url });
  }
  for (const extra of otherPrices) add(extra);

  const multi = [...groups.entries()].filter(([, entries]) => entries.length > 1);
  if (multi.length === 0) return '';

  return multi
    .map(([product, entries]) => {
      const cheapest = Math.min(...entries.map((entry) => entry.saleCents));
      const rows = [...entries]
        .sort((a, b) => a.saleCents - b.saleCents)
        .map((entry) => {
          const best = entry.saleCents === cheapest;
          return `<li class="compare-row${best ? ' is-best' : ''}">
        <span class="store ${storeClass(entry.store)}">${escapeHtml(entry.store)}</span>
        <span class="compare-price">${formatPrice(entry.saleCents)}</span>
        ${best ? '<span class="best-tag">Cheapest</span>' : '<a class="compare-open" href="' + escapeHtml(entry.url) + '" target="_blank" rel="noopener noreferrer">Open</a>'}
      </li>`;
        })
        .join('');
      return `<div class="compare-group">
      <h3>${escapeHtml(product)}</h3>
      <ul class="compare-list">${rows}</ul>
    </div>`;
    })
    .join('\n');
}

export { storeClass };
