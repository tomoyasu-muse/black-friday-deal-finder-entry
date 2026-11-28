// Deal Lantern — the router. One page, hash routes, no network:
//   #/                          the board (filters live in the hash query)
//   #/?cat=Audio&store=Amazon&min=40&sort=discount&q=airpods
//   #/deal/<id>                 one deal, full facts + store link
// Filter controls rewrite the hash, so a filtered view is a real address
// a screenshot can point at. window.__shotReady is false while a page
// renders and true once it is on screen, so a screenshot script knows
// when to capture.

import { deals } from './data.js';
import { dealPage, listPage, missingPage } from './views.js';

const app = document.getElementById('app');

const DEFAULTS = { q: '', cat: 'All', store: 'All', min: 0, sort: 'discount' };

function readState() {
  const state = { ...DEFAULTS };
  const raw = location.hash.replace(/^#\/\?/, '');
  if (!location.hash.startsWith('#/?')) return state;
  for (const pair of raw.split('&')) {
    const [k, v] = pair.split('=');
    if (!k || v === undefined) continue;
    const val = decodeURIComponent(v.replace(/\+/g, ' '));
    if (k === 'q') state.q = val;
    if (k === 'cat') state.cat = val;
    if (k === 'store') state.store = val;
    if (k === 'min') state.min = Number(val) || 0;
    if (k === 'sort') state.sort = val;
  }
  return state;
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat !== 'All') params.set('cat', state.cat);
  if (state.store !== 'All') params.set('store', state.store);
  if (state.min > 0) params.set('min', String(state.min));
  if (state.sort !== 'discount') params.set('sort', state.sort);
  const query = params.toString();
  const next = query ? `#/?${query}` : '#/';
  if (location.hash !== next) history.replaceState(null, '', next);
}

function bindControls(state) {
  const q = document.getElementById('q');
  const store = document.getElementById('store');
  const min = document.getElementById('min');
  const sort = document.getElementById('sort');
  if (!q) return;
  let timer = 0;
  q.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = q.value;
      writeState(state);
      refreshList(state);
    }, 120);
  });
  store.addEventListener('change', () => {
    state.store = store.value;
    writeState(state);
    render();
  });
  min.addEventListener('change', () => {
    state.min = Number(min.value);
    writeState(state);
    render();
  });
  sort.addEventListener('change', () => {
    state.sort = sort.value;
    writeState(state);
    render();
  });
}

// Re-render after a search keystroke, then put the caret back in the
// search box so typing never loses focus.
function refreshList(state) {
  const q = document.getElementById('q');
  const caret = q ? q.selectionStart ?? q.value.length : 0;
  render();
  const again = document.getElementById('q');
  if (again) {
    again.focus();
    try {
      again.setSelectionRange(caret, caret);
    } catch {
      /* some browsers refuse a range on search inputs; focus is enough */
    }
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Deal Lantern`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    const state = readState();
    document.title = 'Deal Lantern — Black Friday 2026 deals, checked';
    app.innerHTML = listPage(state);
    bindControls(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
