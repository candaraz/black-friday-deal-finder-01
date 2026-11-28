// Filter and sort logic for the deal board. Pure functions: they take the deal list and a state object and return
// a new list, so the caller decides when to render.

import { discountPercent } from './format.js';

const VERDICT_BONUS = {
  'All-time low': 15,
  'Strong deal': 8,
  'Fair price': 0,
  'Routine sale': -10,
};

export const SORTS = [
  { id: 'score', label: 'Deal score' },
  { id: 'discount', label: 'Biggest discount' },
  { id: 'price', label: 'Lowest price' },
];

export const MIN_DISCOUNTS = [
  { value: 0, label: 'Any discount' },
  { value: 20, label: '20% off or more' },
  { value: 30, label: '30% off or more' },
  { value: 40, label: '40% off or more' },
  { value: 50, label: '50% off or more' },
  { value: 60, label: '60% off or more' },
];

export const DEFAULT_STATE = {
  query: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  sort: 'score',
};

export function discountPct(deal) {
  return discountPercent(deal.saleCents, deal.usualCents);
}

// Discount percent nudged by how good the roundups say the price is, held inside 1–99 so no card is ever a 0 or a 100.
export function dealScore(deal) {
  const bonus = VERDICT_BONUS[deal.verdict] ?? 0;
  return Math.min(99, Math.max(1, Math.round(discountPct(deal)) + bonus));
}

export function categories(deals) {
  const seen = [];
  for (const deal of deals) if (!seen.includes(deal.category)) seen.push(deal.category);
  return seen;
}

export function stores(deals) {
  return [...new Set(deals.map((deal) => deal.store))].sort();
}

export function filterDeals(deals, state) {
  const query = state.query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category !== 'All' && deal.category !== state.category) return false;
    if (state.store !== 'All' && deal.store !== state.store) return false;
    if (state.minDiscount > 0 && discountPct(deal) < state.minDiscount) return false;
    if (query !== '') {
      const haystack = `${deal.product} ${deal.store} ${deal.category}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sort) {
  const ranked = deals.map((deal, index) => ({ deal, index }));
  ranked.sort((a, b) => {
    if (sort === 'price') {
      return a.deal.saleCents - b.deal.saleCents || dealScore(b.deal) - dealScore(a.deal);
    }
    if (sort === 'discount') {
      return discountPct(b.deal) - discountPct(a.deal) || dealScore(b.deal) - dealScore(a.deal);
    }
    return dealScore(b.deal) - dealScore(a.deal) || discountPct(b.deal) - discountPct(a.deal);
  });
  return ranked.map((entry) => entry.deal);
}

export function stats(deals) {
  const count = deals.length;
  const storeCount = new Set(deals.map((deal) => deal.store)).size;
  const average = count === 0 ? 0 : Math.round(deals.reduce((sum, deal) => sum + discountPct(deal), 0) / count);
  return { count, storeCount, average };
}
