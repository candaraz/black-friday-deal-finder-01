// PRICE CHECK wiring: hold the filter state, read it from the URL on load, and re-render the results, count and
// header stats whenever it changes. No framework, no network.

import { deals, otherStorePrices } from './deals.js';
import {
  DEFAULT_STATE,
  MIN_DISCOUNTS,
  SORTS,
  categories,
  filterDeals,
  sortDeals,
  stats,
  stores,
} from './filters.js';
import {
  categoryChipsHtml,
  compareHtml,
  gridHtml,
  selectOptionsHtml,
  storeOptionsHtml,
} from './render.js';

const categoryList = categories(deals);
const storeList = stores(deals);

function stateFromUrl() {
  const params = new URLSearchParams(location.search);
  const state = { ...DEFAULT_STATE };
  state.query = params.get('q') ?? DEFAULT_STATE.query;
  const category = params.get('cat');
  if (category && categoryList.includes(category)) state.category = category;
  const store = params.get('store');
  if (store && storeList.includes(store)) state.store = store;
  const min = Number(params.get('min'));
  if (MIN_DISCOUNTS.some((option) => option.value === min)) state.minDiscount = min;
  const sort = params.get('sort');
  if (SORTS.some((option) => option.id === sort)) state.sort = sort;
  return state;
}

const state = stateFromUrl();

const els = {
  search: document.getElementById('search'),
  chips: document.getElementById('chips'),
  store: document.getElementById('store'),
  min: document.getElementById('min'),
  sort: document.getElementById('sort'),
  count: document.getElementById('count'),
  grid: document.getElementById('grid'),
  compare: document.getElementById('compare'),
  compareList: document.getElementById('compare-list'),
  statCount: document.getElementById('stat-count'),
  statStores: document.getElementById('stat-stores'),
  statAvg: document.getElementById('stat-avg'),
};

els.chips.innerHTML = categoryChipsHtml(categoryList, state.category);
els.store.innerHTML = storeOptionsHtml(storeList, state.store);
els.min.innerHTML = selectOptionsHtml(MIN_DISCOUNTS, state.minDiscount);
els.sort.innerHTML = selectOptionsHtml(SORTS, state.sort, 'id');
els.search.value = state.query;

function render() {
  const shown = sortDeals(filterDeals(deals, state), state.sort);
  els.grid.innerHTML = gridHtml(shown);
  els.compareList.innerHTML = compareHtml(deals, otherStorePrices);
  els.compare.hidden = els.compareList.innerHTML === '';

  const counts = stats(shown);
  els.count.textContent = `Showing ${counts.count} of ${deals.length} deals`;
  els.statCount.textContent = String(counts.count);
  els.statStores.textContent = String(counts.storeCount);
  els.statAvg.textContent = `${counts.average}%`;
}

els.search.addEventListener('input', () => {
  state.query = els.search.value;
  render();
});

els.chips.addEventListener('click', (event) => {
  const chip = event.target.closest('[data-category]');
  if (!chip) return;
  state.category = chip.dataset.category;
  for (const button of els.chips.querySelectorAll('[data-category]')) {
    const active = button.dataset.category === state.category;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  render();
});

els.store.addEventListener('change', () => {
  state.store = els.store.value;
  render();
});

els.min.addEventListener('change', () => {
  state.minDiscount = Number(els.min.value);
  render();
});

els.sort.addEventListener('change', () => {
  state.sort = els.sort.value;
  render();
});

render();
