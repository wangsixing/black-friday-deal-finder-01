// Real Deal Radar: a deal finder that runs entirely from static files. Hash
// routes, client-side search and filters — no network at runtime.
//
//   #/                 the board, with search + filters
//   #/?cat=Tech&min=50 the board, pre-filtered (filters live in the hash)
//   #/deal/<id>        one deal, with its verdict and check details
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, categories, stores } from './data.js';
import { dealPage, listPage, missing, applyFilters, percentOff, saved, rows } from './views.js';

const app = document.getElementById('app');

function parseHash() {
  const [path, query] = location.hash.slice(2).split('?');
  const params = new URLSearchParams(query ?? '');
  return {
    path: path ?? '',
    state: {
      q: params.get('q') ?? '',
      cat: params.get('cat') ?? '',
      store: params.get('store') ?? '',
      min: Number(params.get('min') ?? 0) || 0,
      sort: params.get('sort') ?? 'off',
    },
  };
}

function counts() {
  const totalSaved = Math.round(deals.reduce((s, d) => s + saved(d), 0));
  const avgOff = Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length);
  return { stores: stores.length, categories: categories.length, totalSaved, avgOff };
}

function render() {
  window.__shotReady = false;
  const { path, state } = parseHash();
  const dealMatch = path.match(/^deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | Real Deal Radar`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else {
    document.title = 'Real Deal Radar — Black Friday 2026 deals, checked by hand';
    app.innerHTML = listPage(deals, state, counts());
    const results = app.querySelector('#results');
    const count = app.querySelector('#count');
    const refresh = () => {
      const next = {
        q: app.querySelector('#q').value,
        cat: app.querySelector('#cat').value,
        store: app.querySelector('#store').value,
        min: Number(app.querySelector('#min').value),
        sort: app.querySelector('#sort').value,
      };
      const shown = applyFilters(deals, next);
      results.innerHTML = rows(shown);
      count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
    };
    for (const id of ['q', 'cat', 'store', 'min', 'sort']) {
      app.querySelector(`#${id}`).addEventListener('input', refresh);
      app.querySelector(`#${id}`).addEventListener('change', refresh);
    }
    refresh();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
