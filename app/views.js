// Deal Lantern — HTML builders. Every value that comes from data is escaped
// before it goes into the page. Prices are formatted as USD; the discount
// and the dollars saved are always computed from price/was, never typed.

import { CATEGORIES, CHECKED_LABEL, STORES, deals } from './data.js';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;

const VERDICT_CLASS = {
  'NEW LOW': 'v-low',
  'DEEP CUT': 'v-deep',
  STRONG: 'v-strong',
  SOLID: 'v-solid',
  MODEST: 'v-modest',
};

export function boardStats(list) {
  const total = list.length;
  const avg = total ? Math.round(list.reduce((a, d) => a + pctOff(d), 0) / total) : 0;
  const save = list.reduce((a, d) => a + saved(d), 0);
  return { total, avg, save };
}

function verdictBadge(d) {
  return `<span class="verdict ${VERDICT_CLASS[d.verdict] || 'v-solid'}">${esc(d.verdict)}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.title)}</a></h3>
  <div class="price-row"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="off">${pctOff(d)}% off</span></div>
  <p class="save-line">You save ${usd(saved(d))}</p>
  <p class="verdict-line">${verdictBadge(d)} <span class="note">${esc(d.note)}</span></p>
  <p class="checked">Checked ${esc(CHECKED_LABEL)} · ${esc(d.source)}</p>
  <p class="card-link"><a class="store-btn" href="${esc(d.url)}" rel="noopener" target="_blank">Check it at ${esc(d.store)} ↗</a></p>
</article>`;
}

function chip(cat, active) {
  const href = cat === 'All' ? '#/' : `#/?cat=${encodeURIComponent(cat)}`;
  return `<a class="chip${active ? ' on' : ''}" href="${href}">${esc(cat)}</a>`;
}

export function filterBar(state) {
  const chips = ['All', ...CATEGORIES].map((c) => chip(c, state.cat === c)).join('');
  const storeOpts = ['All', ...STORES]
    .map((s) => `<option value="${esc(s)}"${state.store === s ? ' selected' : ''}>${esc(s)}</option>`)
    .join('');
  const minOpts = [['0', 'Any discount'], ['20', '20% off or more'], ['40', '40% off or more'], ['50', '50% off or more']]
    .map(([v, l]) => `<option value="${v}"${String(state.min) === v ? ' selected' : ''}>${l}</option>`)
    .join('');
  const sortOpts = [['discount', 'Biggest discount'], ['saving', 'Biggest saving ($)'], ['price', 'Lowest price'], ['name', 'Name A–Z']]
    .map(([v, l]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${l}</option>`)
    .join('');
  return `<section class="filters" aria-label="Search and filters">
  <label class="search">Search <input id="q" type="search" value="${esc(state.q)}" placeholder="Try “AirPods”, “TV”, “Dyson”…"></label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <div class="selects">
    <label>Store <select id="store">${storeOpts}</select></label>
    <label>Discount <select id="min">${minOpts}</select></label>
    <label>Sort by <select id="sort">${sortOpts}</select></label>
  </div>
</section>`;
}

export function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.cat !== 'All' && d.category !== state.cat) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (pctOff(d) < state.min) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === 'discount') shown.sort((a, b) => pctOff(b) - pctOff(a));
  else if (state.sort === 'saving') shown.sort((a, b) => saved(b) - saved(a));
  else if (state.sort === 'price') shown.sort((a, b) => a.price - b.price);
  else shown.sort((a, b) => a.title.localeCompare(b.title));
  return shown;
}

export function listPage(state) {
  const shown = applyFilters(state);
  const stats = boardStats(deals);
  const rows = shown.length
    ? shown.map(dealCard).join('')
    : '<li class="empty">No deal matches those filters. <a href="#/">Clear everything</a>.</li>';
  return `<section class="hero">
  <p class="kicker">BLACK FRIDAY · CYBER MONDAY 2026</p>
  <h1>Real deals, checked by hand.</h1>
  <p class="lede">24 Black Friday deals we found and price-checked ourselves on 28 November 2026 and rechecked on 29 November 2026 — each with its store, sale price, usual price, and an honest verdict on whether it is really a deal.</p>
  <dl class="stats">
    <div><dt>Deals on the board</dt><dd>${stats.total}</dd></div>
    <div><dt>Average discount</dt><dd>${stats.avg}%</dd></div>
    <div><dt>Total savings if you bought one of each</dt><dd>${usd(stats.save)}</dd></div>
    <div><dt>Prices checked</dt><dd class="small">${esc(CHECKED_LABEL)}</dd></div>
  </dl>
</section>
${filterBar(state)}
<p class="count" role="status">Showing ${shown.length} of ${deals.length} deals${state.cat !== 'All' ? ` · ${esc(state.cat)}` : ''}${state.store !== 'All' ? ` · ${esc(state.store)}` : ''}${state.min > 0 ? ` · ${state.min}% off or more` : ''}</p>
<div class="grid">${rows}</div>
<p class="how"><strong>How to read a verdict:</strong> NEW LOW means the lowest price reported this season. DEEP CUT is 50%+ off. STRONG is roughly 30–50% off. SOLID is a real saving, not the deepest. MODEST means the cut is small — we say so instead of hyping it.</p>`;
}

export function dealPage(d) {
  const idx = deals.findIndex((x) => x.id === d.id);
  const prev = deals[(idx - 1 + deals.length) % deals.length];
  const next = deals[(idx + 1) % deals.length];
  return `<p class="back"><a href="#/">&larr; All 24 deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
  <h1>${esc(d.title)}</h1>
  <div class="price-row big"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="off">${pctOff(d)}% off</span></div>
  <p class="save-line big">You save ${usd(saved(d))} off the usual ${usd(d.was)}.</p>
  <div class="verdict-box">${verdictBadge(d)}<p>${esc(d.note)}</p></div>
  <dl class="facts">
    <dt>Store</dt><dd>${esc(d.store)}</dd>
    <dt>Category</dt><dd>${esc(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pctOff(d)}% off (${usd(saved(d))} saved)</dd>
    <dt>Price checked</dt><dd>${esc(CHECKED_LABEL)}</dd>
    <dt>Read in</dt><dd>${esc(d.source)}</dd>
  </dl>
  <p><a class="store-btn big" href="${esc(d.url)}" rel="noopener" target="_blank">Check it at ${esc(d.store)} ↗</a></p>
  <p class="fine">Prices move and stock runs out — the store page is the final word. This page is a snapshot of what the named source showed at the check time above.</p>
  <nav class="pager"><a href="#/deal/${encodeURIComponent(prev.id)}">&larr; ${esc(prev.title)}</a><a href="#/deal/${encodeURIComponent(next.id)}">${esc(next.title)} &rarr;</a></nav>
</article>`;
}

export function missingPage() {
  return `<h1>That deal is not on the board</h1><p>There is no deal at this address. <a href="#/">See all 24 deals</a>.</p>`;
}
