// HTML for each page, built from the deal data. Every value is escaped before it
// goes into the page. Verdicts are computed from the discount alone, so a deal
// can never be dressed up: 50%+ is a real deal, 30–49% solid, 20–29% decent,
// under 20% thin.

const escape = (s) => String(s).replace(/[&<>\"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;
const day = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export function verdict(d) {
  const p = percentOff(d);
  if (p >= 50) return { label: 'REAL DEAL', cls: 'v-real', blurb: 'Half price or better — a genuine cut.' };
  if (p >= 30) return { label: 'SOLID DEAL', cls: 'v-solid', blurb: 'A real saving worth acting on.' };
  if (p >= 20) return { label: 'DECENT', cls: 'v-decent', blurb: 'A fair cut — check it against the usual price.' };
  return { label: 'THIN', cls: 'v-thin', blurb: 'Barely a discount — buy it because you want it, not for the saving.' };
}

function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="prices"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p><span class="verdict ${v.cls}">${v.label}</span></p>
  <p class="note">${escape(d.note)}</p>
  <p class="meta">Checked ${day(d.checked)}</p>
  <p class="cta"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a>
  <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Why?</a></p>
</article>`;
}

export function rows(list) {
  if (list.length === 0) return '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>';
  return `<div class="grid">${list.map(card).join('')}</div>`;
}

export function listPage(deals, state, counts) {
  const { q, cat, store, min, sort } = state;
  return `<section class="hero">
  <p class="kicker">Black Friday &middot; Friday, November 27, 2026 &middot; Cyber Monday November 30</p>
  <h1>Real Deal Radar</h1>
  <p class="lede">Every deal below was found and price-checked by hand this morning. No inflated &ldquo;was&rdquo; prices, no guesswork — each card says when it was checked, where the price was read, and whether the cut is actually real.</p>
  <p class="stats"><strong>${deals.length} deals</strong> checked &middot; <strong>${counts.stores} stores</strong> &middot; <strong>${counts.categories} categories</strong> &middot; <strong>${usd(counts.totalSaved)}</strong> total savings &middot; average <strong>${counts.avgOff}% off</strong></p>
</section>
<section class="controls" aria-label="Find a deal">
  <label class="search">Search <input id="q" type="search" placeholder="Try &ldquo;headphones&rdquo;, &ldquo;Dyson&rdquo;, &ldquo;vacuum&rdquo;&hellip;" value="${escape(q)}"></label>
  <label>Category
    <select id="cat"><option value="">All categories</option>${['Tech', 'Gaming', 'Home & Kitchen', 'Beauty'].map((c) => `<option${c === cat ? ' selected' : ''}>${c}</option>`).join('')}</select>
  </label>
  <label>Store
    <select id="store"><option value="">All stores</option>${['Amazon', 'Best Buy', 'Sephora', 'Target', 'Walmart'].map((s) => `<option${s === store ? ' selected' : ''}>${s}</option>`).join('')}</select>
  </label>
  <label>Discount
    <select id="min">
      <option value="0"${min === 0 ? ' selected' : ''}>Any discount</option>
      <option value="20"${min === 20 ? ' selected' : ''}>20% off or more</option>
      <option value="30"${min === 30 ? ' selected' : ''}>30% off or more</option>
      <option value="50"${min === 50 ? ' selected' : ''}>50% off or more — real deals only</option>
    </select>
  </label>
  <label>Sort
    <select id="sort">
      <option value="off"${sort === 'off' ? ' selected' : ''}>Biggest % off</option>
      <option value="saved"${sort === 'saved' ? ' selected' : ''}>Biggest $ saving</option>
      <option value="price"${sort === 'price' ? ' selected' : ''}>Lowest price</option>
    </select>
  </label>
</section>
<p class="count" id="count"></p>
<div id="results">${rows(applyFilters(deals, state))}</div>
<section class="how">
  <h2>How we check a deal</h2>
  <ol>
    <li><strong>Find it live.</strong> The price must be showing on the store's own page or in a deals roundup quoting the store, on the day — not from last year's sale.</li>
    <li><strong>Compare honestly.</strong> The &ldquo;was&rdquo; price is the store's own usual price. Where a store shows a &ldquo;comparable value&rdquo; instead of a past price, the card says so.</li>
    <li><strong>Grade the cut.</strong> 50%+ is a <span class="verdict v-real">REAL DEAL</span>, 30–49% <span class="verdict v-solid">SOLID DEAL</span>, 20–29% <span class="verdict v-decent">DECENT</span>, under 20% <span class="verdict v-thin">THIN</span>. The grade comes from the numbers, not the hype.</li>
    <li><strong>Stamp it.</strong> Every card shows the exact time the price was checked (UTC). Prices move fast on Black Friday — always check the store page before you pay.</li>
  </ol>
  <p class="fine">All ${deals.length} deals were checked on Friday, November 27, 2026 between 11:28 and 11:45 UTC. This site is an independent roundup; it is not affiliated with Amazon, Best Buy, Target, Walmart or Sephora, and store links open the store's own search for the product.</p>
</section>`;
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter(
    (d) =>
      (state.cat === '' || d.category === state.cat) &&
      (state.store === '' || d.store === state.store) &&
      percentOff(d) >= state.min &&
      (q === '' || `${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q)),
  );
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a),
    saved: (a, b) => saved(b) - saved(a),
    price: (a, b) => a.price - b.price,
  }[state.sort] ?? ((a, b) => percentOff(b) - percentOff(a));
  return [...list].sort(by);
}

export function dealPage(d, deals) {
  const v = verdict(d);
  const siblings = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="prices big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save big">You save ${usd(saved(d))}</p>
  <p><span class="verdict ${v.cls}">${v.label}</span> <span class="blurb">${v.blurb}</span></p>
  <h2>Why this verdict?</h2>
  <p>${escape(d.note)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — save ${usd(saved(d))}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Where it was read</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="cta"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">Prices can change or sell out on Black Friday — check the price in your cart before you pay.</p>
</article>
${siblings.length ? `<section class="more"><h2>More ${escape(d.category)} deals</h2><div class="grid">${siblings.map(card).join('')}</div></section>` : ''}`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
