'use strict';
/* ===== Maktabah Turats v4 ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const LS = {
  get(k, d) { try { const v = localStorage.getItem('turats_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('turats_' + k, JSON.stringify(v)); return true; } catch { return false; } }
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function toast(msg, ms = 2200) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms); }
function toLatinDigits(s) { return String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }
function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '') || 'kitab'; }

/* ===== Arab: normalisasi & regex ===== */
const HK_RANGE = '\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640';
const HK_RE = new RegExp('[' + HK_RANGE + ']', 'g');
const HK_OPT = '[' + HK_RANGE + ']*';
const stripHK = s => String(s || '').replace(HK_RE, '');
const hasArab = s => /[\u0600-\u06FF]/.test(s);
function charPat(ch) {
  if ('اأإآٱ'.includes(ch)) return '[اأإآٱ]';
  if ('يى'.includes(ch)) return '[يى]';
  if ('ةه'.includes(ch)) return '[ةه]';
  return ch.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&');
}
function wordPat(w) { return hasArab(w) ? [...w].map(c => charPat(c) + HK_OPT).join('') : w.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&'); }
function buildQuery(q, mode) {
  const tokens = stripHK(q.trim()).split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;
  const pats = mode === 'phrase' ? [tokens.map(wordPat).join('\\s+')] : tokens.map(wordPat);
  return {
    tokens, mode,
    test: pats.map(p => new RegExp(p, 'i')),
    hl: pats.map(p => new RegExp(p, 'gi')),
    match(text) { return mode === 'any' ? this.test.some(r => r.test(text)) : this.test.every(r => r.test(text)); },
    score(text) { let s = 0; this.hl.forEach(r => { const m = text.match(r); if (m) s += m.length; }); return s; }
  };
}
function rich(text, marks) {
  const rs = [];
  for (const m of marks) {
    if (!m.re) continue;
    const re = new RegExp(m.re.source, m.re.flags.includes('g') ? m.re.flags : m.re.flags + 'g');
    let x;
    while ((x = re.exec(text))) { if (!x[0]) { re.lastIndex++; continue; } rs.push([x.index, x.index + x[0].length, m.cls || '']); }
  }
  rs.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  let out = '', pos = 0;
  for (const [s, e, c] of rs) {
    if (s < pos) continue;
    out += esc(text.slice(pos, s)) + `<mark${c ? ` class="${c}"` : ''}>` + esc(text.slice(s, e)) + '</mark>';
    pos = e;
  }
  return out + esc(text.slice(pos));
}
function snippet(text, res, max = 230) {
  let first = -1;
  res.forEach(r => { const m = new RegExp(r.source, 'i').exec(text); if (m && (first < 0 || m.index < first)) first = m.index; });
  const start = Math.max(0, (first < 0 ? 0 : first) - 50);
  const cut = text.slice(start, start + max);
  return (start > 0 ? '… ' : '') + rich(cut, res.map(re => ({ re }))) + (start + max < text.length ? ' …' : '');
}

/* ===== Penyimpanan (IndexedDB + fallback) ===== */
const DB = {
  db: null,
  open() {
    return new Promise(res => {
      try {
        const r = indexedDB.open('maktabah-turats', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('books', { keyPath: 'id' });
        r.onsuccess = () => { this.db = r.result; res(true); };
        r.onerror = () => res(false);
      } catch { res(false); }
    });
  },
  tx(mode) { return this.db.transaction('books', mode).objectStore('books'); },
  all() { return new Promise((ok, no) => { const q = this.tx('readonly').getAll(); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); },
  put(b) { return new Promise((ok, no) => { const q = this.tx('readwrite').put(b); q.onsuccess = ok; q.onerror = () => no(q.error); }); },
  del(id) { return new Promise((ok, no) => { const q = this.tx('readwrite').delete(id); q.onsuccess = ok; q.onerror = () => no(q.error); }); },
  clear() { return new Promise((ok, no) => { const q = this.tx('readwrite').clear(); q.onsuccess = ok; q.onerror = () => no(q.error); }); }
};
async function saveBook(b) {
  try { if (DB.db) await DB.put(b); else LS.set('kitabs', kitabs); return true; }
  catch (e) { toast('Gagal menyimpan: ' + (e.message || e)); return false; }
}
async function removeBook(id) { try { if (DB.db) await DB.del(id); else LS.set('kitabs', kitabs); } catch (e) { toast('Gagal menghapus'); } }

/* ===== State ===== */
let kitabs = [];
let prefs = Object.assign({ theme: 'light', arabSize: 26, lineH: 2.15, harakat: true, makna: true, workerUrl: '', removedBuiltin: [], recent: {} }, LS.get('prefs', {}));
let favs = LS.get('favs', []);
let bookmarks = LS.get('bookmarks', []);
let anns = LS.get('anns', []);
let history = LS.get('history', []);
let savedRes = LS.get('saved', []);
let lastRead = LS.get('lastRead', null);
let tabs = LS.get('tabs', []);
let activeTab = LS.get('activeTab', 0);
let chat = LS.get('chat', []);
let selFan = 'Semua';
let moreSeg = 'bm';
let findIdx = 0;
let lastSearch = null;
const savePrefs = () => LS.set('prefs', prefs);
const getBook = id => kitabs.find(k => k.id === id);

/* ===== Tema ===== */
function applyTheme() {
  document.body.classList.remove('sepia', 'dark');
  if (prefs.theme !== 'light') document.body.classList.add(prefs.theme);
  $('#themeBtn').textContent = { light: '☀️', sepia: '📜', dark: '🌙' }[prefs.theme];
  document.querySelector('meta[name=theme-color]').content = prefs.theme === 'dark' ? '#111717' : '#0F3D3E';
  document.documentElement.style.setProperty('--arab-size', prefs.arabSize + 'px');
  document.documentElement.style.setProperty('--arab-line', prefs.lineH);
}

/* ===== Navigasi tab ===== */
function goTab(name) {
  $$('.section').forEach(s => s.classList.remove('active'));
  $$('.nav-i').forEach(n => n.classList.remove('active'));
  $('#tab-' + name).classList.add('active');
  $('#nav-' + name).classList.add('active');
  if (name === 'library') renderLibrary();
  if (name === 'reader') renderReader();
  if (name === 'search') refreshFanSelect();
  if (name === 'ai') { updateAiBadge(); renderChat(); }
  if (name === 'more') renderMore();
  window.scrollTo(0, 0);
}

/* ===== Rak kitab ===== */
function renderLibrary() {
  const fans = ['Semua', '★ Favorit', ...new Set(kitabs.map(k => k.fan || 'Lainnya'))];
  if (!fans.includes(selFan)) selFan = 'Semua';
  $('#fanChips').innerHTML = fans.map(f => `<button class="chip ${f === selFan ? 'active' : ''}" data-act="setFan" data-fan="${esc(f)}">${esc(f)}</button>`).join('');
  const q = $('#libQ').value.trim().toLowerCase();
  const qa = stripHK(q);
  let list = kitabs.filter(k => {
    const okFan = selFan === 'Semua' || (selFan === '★ Favorit' ? favs.includes(k.id) : (k.fan || 'Lainnya') === selFan);
    const okQ = !q || [k.latin, k.pengarang, k.fan].some(x => String(x || '').toLowerCase().includes(q)) || stripHK(k.arab || '').includes(qa);
    return okFan && okQ;
  });
  const sort = $('#libSort').value;
  if (sort === 'az') list.sort((a, b) => a.latin.localeCompare(b.latin));
  else if (sort === 'recent') list.sort((a, b) => (prefs.recent[b.id] || 0) - (prefs.recent[a.id] || 0));
  else list.sort((a, b) => (a.fan || '').localeCompare(b.fan || '') || a.latin.localeCompare(b.latin));
  $('#libCount').textContent = `${list.length} dari ${kitabs.length} kitab`;
  const card = k => `<div class="card kcard" data-act="openBook" data-id="${esc(k.id)}">
    <button class="fav" data-act="toggleFav" data-id="${esc(k.id)}" aria-label="Favorit">${favs.includes(k.id) ? '★' : '☆'}</button>
    <button class="menu" data-act="bookMenu" data-id="${esc(k.id)}" aria-label="Menu">⋮</button>
    <div style="height:18px"></div>
    <span class="fan">${esc(k.fan || 'Lainnya')} • ${k.pages.length} hal</span>
    <div class="ar">${esc(k.arab)}</div><div class="la">${esc(k.latin)}</div><div class="me">${esc(k.pengarang || '')}${k.wafat ? ' (w. ' + esc(k.wafat) + ')' : ''}</div></div>`;
  if (!list.length) { $('#libBody').innerHTML = `<div class="empty">Tidak ada kitab yang cocok.<br/><br/><button class="btn btn-primary" data-act="libReset">Tampilkan semua</button></div>`; }
  else if (sort === 'fan') {
    const groups = {};
    list.forEach(k => (groups[k.fan || 'Lainnya'] ||= []).push(k));
    $('#libBody').innerHTML = Object.entries(groups).map(([f, ks]) => `<h3 style="margin:10px 2px 6px">${esc(f)} <span class="muted">(${ks.length})</span></h3><div class="grid">${ks.map(card).join('')}</div>`).join('');
  } else $('#libBody').innerHTML = `<div class="grid">${list.map(card).join('')}</div>`;
  updateBanner();
}
function updateBanner() {
  const b = lastRead && getBook(lastRead.kitabId);
  $('#lastBanner').style.display = b ? 'flex' : 'none';
  if (b) { const p = b.pages[lastRead.pageIdx] || b.pages[0]; $('#lastTitle').textContent = `${b.latin} • Hal. ${p.hal}`; }
}
function toggleFav(id) { const i = favs.indexOf(id); i >= 0 ? favs.splice(i, 1) : favs.push(id); LS.set('favs', favs); renderLibrary(); }

/* ===== Pembaca ===== */
const curTab = () => tabs[activeTab];
function persistTabs() { LS.set('tabs', tabs); LS.set('activeTab', activeTab); }
function openBook(id, pageIdx = 0, stay = false) {
  const b = getBook(id); if (!b) return;
  pageIdx = Math.max(0, Math.min(pageIdx, b.pages.length - 1));
  let i = tabs.findIndex(t => t.kitabId === id);
  if (i < 0) { tabs.push({ kitabId: id, pageIdx }); i = tabs.length - 1; } else tabs[i].pageIdx = pageIdx;
  activeTab = i; trackRead(); persistTabs();
  if (!stay) goTab('reader');
}
function trackRead() {
  const t = curTab(); if (!t) return;
  const b = getBook(t.kitabId); if (!b) return;
  lastRead = { kitabId: t.kitabId, pageIdx: t.pageIdx };
  LS.set('lastRead', lastRead);
  prefs.recent[t.kitabId] = Date.now(); savePrefs();
  history = history.filter(h => h.kitabId !== t.kitabId);
  history.unshift({ kitabId: t.kitabId, pageIdx: t.pageIdx, ts: Date.now() });
  history = history.slice(0, 50); LS.set('history', history);
}
function closeTab(i) {
  tabs.splice(i, 1);
  if (activeTab >= tabs.length) activeTab = Math.max(0, tabs.length - 1);
  persistTabs(); renderReader();
}
function goPage(n) {
  const t = curTab(); if (!t) return;
  const b = getBook(t.kitabId);
  n = Math.max(0, Math.min(n, b.pages.length - 1));
  if (n === t.pageIdx && $('#pageBox').innerHTML) return;
  t.pageIdx = n; trackRead(); persistTabs(); renderReader(); window.scrollTo(0, 0);
}
function renderReader() {
  tabs = tabs.filter(t => getBook(t.kitabId));
  if (!tabs.length && lastRead && getBook(lastRead.kitabId)) { tabs = [{ kitabId: lastRead.kitabId, pageIdx: lastRead.pageIdx }]; activeTab = 0; }
  if (activeTab >= tabs.length) activeTab = 0;
  $('#readerTabs').innerHTML = tabs.map((t, i) => `<div class="tab ${i === activeTab ? 'active' : ''}" data-act="switchTab" data-i="${i}">${esc(getBook(t.kitabId).latin.slice(0, 22))}<span class="x" data-act="closeTab" data-i="${i}">✕</span></div>`).join('');
  const has = tabs.length > 0;
  $('#readerEmpty').style.display = has ? 'none' : 'block';
  $('#readerWrap').style.display = has ? 'block' : 'none';
  if (!has) return;
  const t = curTab(), b = getBook(t.kitabId);
  if (!b.pages.length) { $('#pageBox').innerHTML = '<div class="empty">Kitab ini belum memiliki halaman.</div>'; return; }
  t.pageIdx = Math.min(t.pageIdx, b.pages.length - 1);
  const p = b.pages[t.pageIdx];
  $('#pageInd').textContent = `${b.latin} • Hal. ${p.hal} (${t.pageIdx + 1}/${b.pages.length})`;
  const sl = $('#pageSlider'); sl.max = b.pages.length; sl.value = t.pageIdx + 1; $('#pageMax').textContent = b.pages.length;
  $('#harakatBtn').textContent = 'Harakat: ' + (prefs.harakat ? 'ON' : 'OFF');
  $('#maknaBtn').textContent = 'Makna: ' + (prefs.makna ? 'ON' : 'OFF');
  const isBm = bookmarks.some(x => x.kitabId === b.id && x.pageIdx === t.pageIdx);
  $('#bmBtn').textContent = isBm ? '★ Ditandai' : '☆ Tandai';

  const pageAnns = anns.filter(a => a.kitabId === b.id && a.pageIdx === t.pageIdx);
  const marks = pageAnns.filter(a => a.text).map(a => ({ re: new RegExp(wordPat(stripHK(a.text).trim()).replace(/(\[\\s\]|\s)+/g, '\\s+'), 'i'), cls: 'ann-' + a.color }));
  const fq = $('#findQ').value.trim();
  if ($('#findBar').style.display !== 'none' && fq) { const q = buildQuery(fq, 'phrase'); if (q) marks.push({ re: q.hl[0], cls: 'find' }); }
  let ar = p.arab || '';
  if (!prefs.harakat) ar = stripHK(ar);
  let arHtml;
  if (ar.includes('#')) {
    const hs = ar.split('#').map(s => s.trim()).filter(Boolean);
    const rows = []; for (let i = 0; i < hs.length; i += 2) rows.push(hs.slice(i, i + 2).map(h => `<div>${rich(h, marks)}</div>`).join(''));
    arHtml = `<div class="arab nazm">${rows.map(r => `<div class="bayt">${r}</div>`).join('')}</div>`;
  } else arHtml = ar ? `<div class="arab" id="arabText">${rich(ar, marks)}</div>` : '';
  $('#pageBox').innerHTML = `<div class="page-h"><span><b>${esc(b.latin)}</b> (${esc(b.fan || '')})</span><span class="bab">${esc(p.bab || '')}</span></div>${arHtml}` +
    (prefs.makna && (p.makna || p.terjemah) ? `<div class="makna">${p.makna ? `<span class="lb">Makna Pesantren / Gandul</span><p style="margin-bottom:8px">${esc(p.makna)}</p>` : ''}${p.terjemah ? `<span class="lb">Terjemah Indonesia</span><p>${esc(p.terjemah)}</p>` : ''}</div>` : '');
  $('#annList').innerHTML = pageAnns.map(a => `<div class="ann-note"><mark class="ann-${a.color}">&nbsp;</mark><div style="flex:1">${a.text ? `<div style="font-family:Amiri,serif;font-size:17px;direction:rtl">${esc(a.text)}</div>` : ''}${esc(a.note || '')}</div><button class="btn btn-sm" data-act="editAnn" data-id="${a.id}">✎</button><button class="btn btn-sm btn-danger" data-act="delAnn" data-id="${a.id}">🗑</button></div>`).join('');
  updateFindCount();
}
function toggleBookmark() {
  const t = curTab(); if (!t) return; const b = getBook(t.kitabId);
  const i = bookmarks.findIndex(x => x.kitabId === b.id && x.pageIdx === t.pageIdx);
  if (i >= 0) bookmarks.splice(i, 1);
  else { const p = b.pages[t.pageIdx]; bookmarks.unshift({ kitabId: b.id, pageIdx: t.pageIdx, hal: p.hal, bab: p.bab, ts: Date.now() }); }
  LS.set('bookmarks', bookmarks); renderReader();
}
function pageText() {
  const t = curTab(); const b = getBook(t.kitabId); const p = b.pages[t.pageIdx];
  return `${p.arab || ''}\n\n${p.terjemah || ''}\n\n— ${b.latin}${b.pengarang ? ', ' + b.pengarang : ''}, ${p.bab ? p.bab + ', ' : ''}Hal. ${p.hal}`.trim();
}
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); } catch { const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  toast('Tersalin ✓');
}
function updateFindCount() {
  const n = $$('#pageBox mark.find').length;
  $('#findCount').textContent = $('#findQ').value.trim() ? (n ? `${n} ditemukan di halaman ini` : 'Tidak ditemukan di halaman ini') : '';
}
function findNext() {
  const ms = $$('#pageBox mark.find'); if (!ms.length) return;
  findIdx = (findIdx + 1) % ms.length; ms[findIdx].scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function selectedArab() { const s = window.getSelection(); const txt = s ? s.toString().trim() : ''; return txt && $('#pageBox').contains(s.anchorNode) ? txt : ''; }

/* ===== Modal ===== */
function openModal(html) { $('#modal').innerHTML = html; $('#modalBg').classList.add('open'); }
function closeModal() { $('#modalBg').classList.remove('open'); $('#modal').innerHTML = ''; }
function openToc() {
  const t = curTab(); if (!t) return; const b = getBook(t.kitabId);
  openModal(`<div class="row between"><h3>Daftar Isi — ${esc(b.latin)}</h3><button class="btn btn-sm" data-act="closeModal">Tutup</button></div>
    <div class="row" style="margin:8px 0"><input type="number" id="jumpN" min="1" max="${b.pages.length}" placeholder="Loncat ke halaman ke-…" style="flex:1"/><button class="btn btn-primary" data-act="jump">Pergi</button></div>
    <input type="search" id="tocQ" placeholder="Filter bab…" style="margin-bottom:6px"/><div id="tocList"></div>`);
  const draw = () => {
    const q = stripHK($('#tocQ').value.trim()); let n = 0;
    $('#tocList').innerHTML = b.pages.map((p, i) => ({ p, i })).filter(({ p }) => !q || stripHK(p.bab || '').includes(q) || String(p.hal) === q).slice(0, 400)
      .map(({ p, i }) => (n++, `<div class="toc-item ${i === t.pageIdx ? 'cur' : ''}" data-act="gotoPage" data-i="${i}"><span>Hal. ${esc(p.hal)}</span><span class="a">${esc(p.bab || '—')}</span></div>`)).join('') || '<div class="empty">Tidak ada bab yang cocok.</div>';
  };
  draw(); $('#tocQ').addEventListener('input', debounce(draw, 150));
}
function openView() {
  openModal(`<div class="row between"><h3>Tampilan Baca</h3><button class="btn btn-sm" data-act="closeModal">Selesai</button></div>
    <div class="field"><label>Ukuran huruf Arab: <span id="fsv">${prefs.arabSize}</span>px</label><input type="range" id="fsR" min="18" max="52" value="${prefs.arabSize}"/></div>
    <div class="field"><label>Tinggi baris: <span id="lhv">${prefs.lineH}</span></label><input type="range" id="lhR" min="1.5" max="3" step="0.05" value="${prefs.lineH}"/></div>
    <div class="field"><label>Tema</label><div class="chips">${['light', 'sepia', 'dark'].map(x => `<button class="chip ${prefs.theme === x ? 'active' : ''}" data-act="setTheme" data-t="${x}">${{ light: 'Terang', sepia: 'Sepia', dark: 'Gelap' }[x]}</button>`).join('')}</div></div>`);
  $('#fsR').oninput = e => { prefs.arabSize = +e.target.value; $('#fsv').textContent = prefs.arabSize; applyTheme(); savePrefs(); };
  $('#lhR').oninput = e => { prefs.lineH = +e.target.value; $('#lhv').textContent = prefs.lineH; applyTheme(); savePrefs(); };
}
function annModal(a) {
  const sel = a ? a.text : selectedArab();
  const col = a ? a.color : 'y';
  openModal(`<div class="row between"><h3>${a ? 'Ubah' : 'Tambah'} Catatan / Sorot</h3><button class="btn btn-sm" data-act="closeModal">Batal</button></div>
    <div class="field"><label>Teks yang disorot (pilih teks Arab di halaman sebelum menekan tombol ini; boleh kosong)</label><textarea id="annT" rows="2" dir="auto">${esc(sel)}</textarea></div>
    <div class="field"><label>Warna</label><div class="chips" id="annC">${[['y', 'Kuning'], ['g', 'Hijau'], ['b', 'Biru'], ['p', 'Pink']].map(([c, n]) => `<button class="chip ann-${c} ${c === col ? 'active' : ''}" data-act="annColor" data-c="${c}" style="${c === col ? 'outline:2px solid var(--primary)' : ''}">${n}</button>`).join('')}</div></div>
    <div class="field"><label>Catatan</label><textarea id="annN" rows="3">${esc(a ? a.note : '')}</textarea></div>
    <button class="btn btn-primary" data-act="saveAnn" data-id="${a ? a.id : ''}" data-c="${col}" id="annSave">Simpan</button>`);
}

/* ===== Pencarian ===== */
function refreshFanSelect() {
  const sel = $('#gFan'), cur = sel.value;
  sel.innerHTML = '<option value="">Semua kitab</option>' + [...new Set(kitabs.map(k => k.fan || 'Lainnya'))].map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('');
  sel.value = cur;
}
let searchToken = 0;
async function doSearch() {
  const qs = $('#gQ').value; const mode = $('#gMode').value, scope = $('#gScope').value, fan = $('#gFan').value;
  const out = $('#gRes');
  const q = buildQuery(qs, mode);
  if (!q) { out.innerHTML = ''; return; }
  const my = ++searchToken;
  out.innerHTML = '<div class="empty">Mencari…</div>';
  const results = []; let n = 0;
  for (const k of kitabs) {
    if (fan && (k.fan || 'Lainnya') !== fan) continue;
    for (let i = 0; i < k.pages.length; i++) {
      const p = k.pages[i];
      const txt = scope === 'arab' ? p.arab || '' : scope === 'id' ? `${p.bab || ''}\n${p.makna || ''}\n${p.terjemah || ''}` : `${p.arab || ''}\n${p.bab || ''}\n${p.makna || ''}\n${p.terjemah || ''}`;
      if (q.match(txt)) results.push({ k, i, p, s: q.score(txt) });
      if (++n % 400 === 0) { await sleep(0); if (my !== searchToken) return; }
    }
  }
  if (my !== searchToken) return;
  results.sort((a, b) => b.s - a.s);
  lastSearch = { q: qs, mode, scope, items: results.map(r => ({ kitabId: r.k.id, pageIdx: r.i })), shown: 0, results, query: q };
  if (!results.length) { out.innerHTML = `<div class="card empty">Tidak ditemukan hasil untuk “${esc(qs)}”.${mode === 'phrase' ? '<br/>Coba mode “Semua kata”.' : ''}</div>`; return; }
  out.innerHTML = `<div class="row between" style="margin-bottom:8px"><b style="font-size:13px">${results.length} hasil</b><button class="btn btn-sm" data-act="saveResult">💾 Simpan hasil</button></div><div id="resList"></div><div id="moreBtn"></div>`;
  showMoreResults();
}
function showMoreResults() {
  const s = lastSearch; const chunk = s.results.slice(s.shown, s.shown + 25);
  const hl = s.query.hl;
  $('#resList').insertAdjacentHTML('beforeend', chunk.map(r => {
    const arSnip = r.p.arab && hl.some(re => new RegExp(re.source, 'i').test(r.p.arab)) ? `<div class="snip">${snippet(r.p.arab, hl)}</div>` : '';
    const trSrc = r.p.terjemah || r.p.makna || '';
    const trSnip = trSrc ? `<div class="tr">${hl.some(re => new RegExp(re.source, 'i').test(trSrc)) ? snippet(trSrc, hl, 200) : esc(trSrc.slice(0, 160)) + (trSrc.length > 160 ? '…' : '')}</div>` : '';
    return `<div class="card res" data-act="openHit" data-id="${esc(r.k.id)}" data-i="${r.i}" data-q="${esc(s.q)}"><div class="meta"><b>${esc(r.k.latin)}</b> (${esc(r.k.fan || '')}) • Hal. ${esc(r.p.hal)} • ${esc(r.p.bab || '')}</div>${arSnip || (!trSnip ? `<div class="snip">${esc((r.p.arab || '').slice(0, 160))}</div>` : '')}${trSnip}</div>`;
  }).join(''));
  s.shown += chunk.length;
  $('#moreBtn').innerHTML = s.shown < s.results.length ? `<button class="btn" style="width:100%" data-act="moreRes">Tampilkan lagi (${s.results.length - s.shown})</button>` : '';
}

/* ===== Tanya AI ===== */
const STOP = new Set('apa yang dan di ke dari untuk dalam adalah itu ini atau dengan pada saja para bagaimana mengapa kenapa apakah hukum bolehkah boleh tidak ada akan oleh sebagai juga serta tentang menurut kitab'.split(' '));
function rankRefs(question, n = 4) {
  const toks = stripHK(question.toLowerCase()).replace(/[?.,!؟،:;()"]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
  if (!toks.length) return [];
  const pats = toks.map(t => new RegExp(wordPat(t), 'i'));
  const out = [];
  kitabs.forEach(k => k.pages.forEach((p, i) => {
    const head = `${k.latin} ${k.fan} ${p.bab || ''}`, body = `${p.arab || ''} ${p.makna || ''} ${p.terjemah || ''}`;
    let s = 0; pats.forEach(r => { if (r.test(head)) s += 2; if (r.test(body)) s += 1; });
    if (s > 0) out.push({ s, k, p, i });
  }));
  return out.sort((a, b) => b.s - a.s).slice(0, n);
}
function mdToHtml(t) {
  return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>')
    .replace(/([\u0600-\u06FF][\u0600-\u06FF\s\u064B-\u0652\u0670،؛؟.():]{12,}[\u0600-\u06FF\u064B-\u0652])/g, '<span dir="rtl" style="font-family:Amiri,serif;font-size:1.25em;line-height:2">$1</span>')
    .replace(/\n/g, '<br/>');
}
function updateAiBadge() { $('#aiBadge').innerHTML = prefs.workerUrl ? '<span class="dot g"></span>Gemini via Worker aktif' : '<span class="dot a"></span>Mode lokal (belum ada Worker URL)'; }
function renderChat() {
  $('#chat').innerHTML = '<div class="msg ai">Assalamu\'alaikum. Silakan ajukan pertanyaan fikih, nahwu, tafsir, hadis, atau tasawuf.</div>' + chat.map(m => `<div class="msg ${m.role}">${m.html}</div>`).join('');
  $('#chat').scrollTop = 1e9;
}
function pushChat(role, html) { chat.push({ role, html }); chat = chat.slice(-30); LS.set('chat', chat); }
async function ask(qOverride) {
  const inp = $('#aiQ'); const question = (qOverride || inp.value).trim(); if (!question) return;
  inp.value = ''; $('#askBtn').disabled = true;
  pushChat('user', esc(question));
  const refs = rankRefs(question);
  const chatEl = $('#chat');
  chatEl.insertAdjacentHTML('beforeend', `<div class="msg user">${esc(question)}</div><div class="msg ai" id="pending">${prefs.workerUrl ? 'Merumuskan jawaban…' : 'Menelusuri kitab…'}</div>`);
  chatEl.scrollTop = 1e9;
  let html = '', ok = false;
  if (prefs.workerUrl) {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 45000);
    try {
      const res = await fetch(prefs.workerUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ question, contexts: refs.map(r => ({ kitab: r.k.latin, bab: r.p.bab, hal: r.p.hal, arab: r.p.arab, makna: r.p.makna, terjemah: r.p.terjemah })) })
      });
      const data = await res.json().catch(() => ({}));
      if (data.answer) { html = mdToHtml(data.answer); ok = true; } else html = `<b>Error Worker:</b> ${esc(data.error || 'HTTP ' + res.status)}<br/><br/>`;
    } catch (e) { html = `<b>Gagal terhubung ke Worker:</b> ${esc(e.name === 'AbortError' ? 'waktu habis' : e.message)}<br/><br/>`; }
    clearTimeout(to);
  }
  if (!ok) {
    if (!refs.length) html += 'Belum ada ibarat yang cocok di kitab lokal. ' + (prefs.workerUrl ? '' : 'Hubungkan Worker di Lainnya → Pengaturan untuk jawaban Gemini, atau impor lebih banyak kitab.');
    else { const b = refs[0]; html += `Rujukan lokal terdekat: <b>${esc(b.k.latin)}</b> (${esc(b.p.bab || '')}, Hal. ${esc(b.p.hal)})<div class="ar">${esc(b.p.arab || '')}</div><b>Artinya:</b> ${esc(b.p.terjemah || b.p.makna || '-')}`; }
  }
  if (refs.length) html += '<div style="margin-top:6px">' + refs.map(r => `<span class="pill" data-act="openBook" data-id="${esc(r.k.id)}" data-i="${r.i}">📖 ${esc(r.k.latin)} Hal. ${esc(r.p.hal)}</span>`).join('') + '</div>';
  pushChat('ai', html);
  const pend = $('#pending'); if (pend) { pend.removeAttribute('id'); pend.innerHTML = html; }
  chatEl.scrollTop = 1e9; $('#askBtn').disabled = false;
}

/* ===== Lainnya ===== */
const SEGS = [['bm', '🔖 Penanda'], ['ann', '✎ Catatan'], ['hist', '🕘 Riwayat'], ['saved', '💾 Hasil'], ['set', '⚙️ Pengaturan']];
function renderMore() {
  $('#moreSeg').innerHTML = SEGS.map(([k, n]) => `<button class="chip ${k === moreSeg ? 'active' : ''}" data-act="seg" data-s="${k}">${n}</button>`).join('');
  const body = $('#moreBody');
  const bname = id => getBook(id)?.latin || '(kitab dihapus)';
  const rowOpen = (id, i, title, sub, extra = '') => `<div class="list-i"><div style="flex:1;min-width:0"><b>${esc(title)}</b><div class="muted">${esc(sub)}</div></div><button class="btn btn-sm btn-primary" data-act="openBook" data-id="${esc(id)}" data-i="${i}">Buka</button>${extra}</div>`;
  if (moreSeg === 'bm') body.innerHTML = `<div class="card">${bookmarks.filter(b => getBook(b.kitabId)).map(b => rowOpen(b.kitabId, b.pageIdx, `${bname(b.kitabId)} • Hal. ${b.hal}`, b.bab || '', `<button class="btn btn-sm btn-danger" data-act="delBm" data-id="${esc(b.kitabId)}" data-i="${b.pageIdx}">🗑</button>`)).join('') || '<div class="empty">Belum ada penanda. Tekan ☆ Tandai di halaman baca.</div>'}</div>`;
  else if (moreSeg === 'ann') body.innerHTML = `<div class="card">${anns.filter(a => getBook(a.kitabId)).map(a => `<div class="list-i"><div style="flex:1;min-width:0"><b>${esc(bname(a.kitabId))} • Hal. ${esc(getBook(a.kitabId).pages[a.pageIdx]?.hal ?? '')}</b>${a.text ? `<div style="font-family:Amiri,serif;font-size:17px;direction:rtl"><mark class="ann-${a.color}">${esc(a.text.slice(0, 120))}</mark></div>` : ''}<div class="muted">${esc(a.note || '')}</div></div><button class="btn btn-sm btn-primary" data-act="openBook" data-id="${esc(a.kitabId)}" data-i="${a.pageIdx}">Buka</button></div>`).join('') || '<div class="empty">Belum ada catatan.</div>'}</div>`;
  else if (moreSeg === 'hist') body.innerHTML = `<div class="card">${history.filter(h => getBook(h.kitabId)).map(h => rowOpen(h.kitabId, h.pageIdx, `${bname(h.kitabId)} • Hal. ${getBook(h.kitabId).pages[h.pageIdx]?.hal ?? ''}`, new Date(h.ts).toLocaleString('id-ID'))).join('') || '<div class="empty">Belum ada riwayat.</div>'}${history.length ? '<button class="btn btn-sm btn-danger" data-act="clearHist" style="margin-top:8px">Bersihkan riwayat</button>' : ''}</div>`;
  else if (moreSeg === 'saved') body.innerHTML = `<div class="card">${savedRes.map(s => `<div class="list-i"><div style="flex:1"><b>${esc(s.q)}</b><div class="muted">${s.items.length} hasil • ${new Date(s.ts).toLocaleString('id-ID')}</div></div><button class="btn btn-sm btn-primary" data-act="runSaved" data-id="${s.id}">Jalankan</button><button class="btn btn-sm btn-danger" data-act="delSaved" data-id="${s.id}">🗑</button></div>`).join('') || '<div class="empty">Belum ada hasil pencarian tersimpan.</div>'}</div>`;
  else renderSettings(body);
}
async function renderSettings(body) {
  let usage = '';
  try { const e = await navigator.storage.estimate(); usage = `Penyimpanan terpakai: ${(e.usage / 1048576).toFixed(1)} MB dari ${(e.quota / 1048576).toFixed(0)} MB`; } catch { }
  const pages = kitabs.reduce((a, k) => a + k.pages.length, 0);
  body.innerHTML = `
  <div class="card" style="border-inline-start:4px solid var(--primary)"><h3>Cloudflare Worker + Gemini</h3>
    <p class="muted" style="margin-bottom:8px">Deploy <code>backend-worker/worker.js</code>, set secret <code>GEMINI_API_KEY</code>, lalu tempel URL Worker.</p>
    <input type="url" id="wUrl" placeholder="https://maktabah-turats-ai.nama.workers.dev" value="${esc(prefs.workerUrl)}" style="margin-bottom:8px"/>
    <div class="row"><button class="btn btn-primary" data-act="saveWorker">Simpan</button><button class="btn btn-gold" data-act="testWorker">Tes Koneksi</button><button class="btn" data-act="showWorker">Kode Worker</button></div>
    <div class="muted" id="wRes" style="margin-top:6px"></div><div id="wCode"></div></div>
  <div class="card"><h3>Perpustakaan</h3><p class="muted" style="margin-bottom:8px">${kitabs.length} kitab • ${pages} halaman. ${esc(usage)}</p>
    <div class="row"><button class="btn btn-primary" data-act="openImport">＋ Impor Kitab</button><button class="btn" data-act="restoreBuiltin">Muat ulang kitab bawaan</button></div></div>
  <div class="card"><h3>Cadangan & Pemulihan</h3><p class="muted" style="margin-bottom:8px">Backup mencakup semua kitab, penanda, catatan, favorit, riwayat, dan pengaturan (termasuk URL Worker).</p>
    <div class="row"><button class="btn btn-primary" data-act="backup">⬇ Backup semua</button><button class="btn" data-act="restore">⬆ Pulihkan backup</button><button class="btn btn-danger" data-act="wipe">Hapus semua data</button></div></div>
  <div class="card"><h3>Tentang</h3><p class="muted">Maktabah Turats v4 — pembaca kitab offline (PWA/Android), pencarian lintas kitab tanpa harakat, catatan & sorotan, serta Tanya AI. Kitab bawaan hanya cuplikan; tambahkan kitab Anda lewat Impor.</p></div>`;
}

/* ===== Impor / Ekspor ===== */
function parseTxt(text, isHtml) {
  if (isHtml) { const d = new DOMParser().parseFromString(text.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d)>/gi, '\n\n'), 'text/html'); text = d.body.textContent || ''; }
  text = text.replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '');
  const MARK = /(?:^|\n)[ \t]*[\[\(]\s*(?:ص|صفحة|page|hal(?:aman)?)\s*[:：.\-]?\s*([0-9٠-٩]+)\s*[\]\)][ \t]*(?=\n|$)/gi;
  const parts = text.split(MARK); const pages = [];
  const add = (hal, body) => {
    body = body.trim(); if (!body) return;
    const lines = body.split('\n'); let bab = '';
    if (lines[0].length < 80 && /^[\s(]*(باب|كتاب|فصل|مقدمة|bab|fasal|pasal)/i.test(lines[0])) { bab = lines.shift().trim(); body = lines.join('\n').trim(); }
    const ar = hasArab(body) && (body.match(/[\u0600-\u06FF]/g) || []).length > body.length * 0.3;
    pages.push({ hal, bab, arab: ar ? body : '', makna: '', terjemah: ar ? '' : body });
  };
  if (parts.length > 2) {
    if (parts[0].trim()) add(1, parts[0]);
    for (let i = 1; i < parts.length; i += 2) add(parseInt(toLatinDigits(parts[i]), 10), parts[i + 1] || '');
  } else {
    const paras = text.split(/\n{2,}/); let buf = '', n = 1;
    for (const p of paras) { if (buf && buf.length + p.length > 1800) { add(n++, buf); buf = ''; } buf += (buf ? '\n\n' : '') + p; }
    add(n, buf);
  }
  return pages;
}
function normalizeBook(b, builtin = false) {
  if (!b || !Array.isArray(b.pages)) throw new Error('Format kitab tidak valid (butuh array "pages").');
  const latin = String(b.latin || b.title || b.arab || 'Kitab tanpa judul');
  return {
    id: String(b.id || slug(latin)), arab: String(b.arab || latin), latin, pengarang: String(b.pengarang || b.author || ''),
    wafat: String(b.wafat || ''), fan: String(b.fan || 'Lainnya'), builtin,
    pages: b.pages.map((p, i) => ({ hal: p.hal ?? i + 1, bab: String(p.bab || ''), arab: String(p.arab || p.text || ''), makna: String(p.makna || ''), terjemah: String(p.terjemah || '') }))
  };
}
async function addBooks(list, overwrite = true) {
  let n = 0;
  for (const raw of list) {
    const b = normalizeBook(raw);
    const exists = getBook(b.id);
    if (exists && !overwrite) b.id = b.id + '-' + uid().slice(-4);
    const i = kitabs.findIndex(k => k.id === b.id);
    if (i >= 0) kitabs[i] = b; else kitabs.push(b);
    prefs.removedBuiltin = (prefs.removedBuiltin || []).filter(x => x !== b.id);
    await saveBook(b); n++;
  }
  savePrefs(); return n;
}
function openImport() {
  openModal(`<div class="row between"><h3>Impor Kitab</h3><button class="btn btn-sm" data-act="closeModal">Tutup</button></div>
  <p class="muted" style="margin:6px 0 10px">Format: <b>JSON</b> (lihat contoh di bawah), atau <b>TXT/HTML</b> hasil ekspor Maktabah Syamilah / Turath / OpenITI. Penanda halaman seperti <code>[ص: 12]</code> atau <code>[Page 12]</code> otomatis dipecah; tanpa penanda, teks dipotong per ±1800 karakter. Teks Arab harus sudah berupa teks (bukan file .bok/.sqlite/PDF).</p>
  <div class="field"><label>Judul Arab</label><input type="text" id="iAr" dir="rtl"/></div>
  <div class="field"><label>Judul Latin</label><input type="text" id="iLa"/></div>
  <div class="field"><label>Pengarang</label><input type="text" id="iAu"/></div>
  <div class="field"><label>Fan / kategori</label><input type="text" id="iFan" list="fanList" placeholder="Fikih, Nahwu, Tafsir, …"/><datalist id="fanList">${[...new Set(['Fikih', 'Nahwu', 'Sharaf', 'Tafsir', 'Hadis', 'Tasawuf', 'Tauhid', 'Ushul Fikih', 'Sirah', ...kitabs.map(k => k.fan)])].map(f => `<option value="${esc(f)}">`).join('')}</datalist></div>
  <div class="dz" id="dz" data-act="pickFile">📂 Ketuk untuk memilih berkas (boleh banyak) atau seret ke sini<br/><span class="muted">Metadata di atas dipakai untuk berkas TXT/HTML; JSON memakai metadata di dalam berkas.</span></div>
  <div class="field" style="margin-top:10px"><label>…atau tempel JSON / teks kitab</label><textarea id="iPaste" rows="4" placeholder='{"id":"safinah","arab":"سفينة النجاة","latin":"Safinatun Najah","pengarang":"…","fan":"Fikih","pages":[{"hal":1,"bab":"…","arab":"…","makna":"…","terjemah":"…"}]}'></textarea></div>
  <button class="btn btn-primary" data-act="importPaste">Impor dari kotak</button><div class="muted" id="iRes" style="margin-top:8px"></div>`);
  const dz = $('#dz');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('over'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('over'); importFiles(e.dataTransfer.files); });
}
const meta = () => ({ arab: $('#iAr')?.value.trim(), latin: $('#iLa')?.value.trim(), pengarang: $('#iAu')?.value.trim(), fan: $('#iFan')?.value.trim() });
async function importContent(text, name, isHtml) {
  const t = text.trim();
  let j = null;
  if (t.startsWith('{') || t.startsWith('[')) { try { j = JSON.parse(t); } catch { j = null; } }
  if (j && typeof j === 'object') {
    if (j.app === 'maktabah-turats') throw new Error('Ini berkas backup lengkap. Gunakan Lainnya → Pengaturan → Pulihkan backup.');
    const list = Array.isArray(j) ? j : j.kitabs ? j.kitabs : [j];
    return addBooks(list, true);
  }
  if (/^[\[{]\s*"/.test(t)) throw new Error('JSON tidak valid. Periksa tanda kutip/koma.');
  const m = meta(); const base = name.replace(/\.[^.]+$/, '');
  const pages = parseTxt(text, isHtml);
  if (!pages.length) throw new Error('Tidak ada teks yang terbaca.');
  return addBooks([{ id: slug(m.latin || base) + '-' + uid().slice(-4), arab: m.arab || m.latin || base, latin: m.latin || base, pengarang: m.pengarang, fan: m.fan || 'Lainnya', pages }], false);
}
async function importFiles(files) {
  const res = $('#iRes'); let total = 0;
  for (const f of files) {
    try {
      if (res) res.textContent = 'Membaca ' + f.name + '…';
      const txt = await f.text();
      total += await importContent(txt, f.name, /\.html?$/i.test(f.name));
    } catch (e) { if (res) res.innerHTML = `<span style="color:var(--danger)">❌ ${esc(f.name)}: ${esc(e.message)}</span>`; toast('Gagal: ' + e.message, 4000); return; }
  }
  toast(`✅ ${total} kitab diimpor`); closeModal(); renderLibrary(); refreshFanSelect();
}
function download(name, text, type = 'application/json') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function backupAll() { download('maktabah-turats-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ app: 'maktabah-turats', version: 4, kitabs, bookmarks, anns, favs, history, savedRes, prefs })); }
async function restoreFile(f) {
  try {
    const j = JSON.parse(await f.text());
    if (j.app !== 'maktabah-turats') throw new Error('Bukan berkas backup Maktabah Turats.');
    if (!confirm('Pulihkan backup? Data dengan ID yang sama akan ditimpa.')) return;
    await addBooks(j.kitabs || [], true);
    const uni = (a, b, key) => { const m = new Map(); [...(a || []), ...(b || [])].forEach(x => m.set(key(x), x)); return [...m.values()]; };
    bookmarks = uni(bookmarks, j.bookmarks, x => x.kitabId + ':' + x.pageIdx);
    anns = uni(anns, j.anns, x => x.id); favs = [...new Set([...favs, ...(j.favs || [])])];
    savedRes = uni(savedRes, j.savedRes, x => x.id); history = (j.history || history).slice(0, 50);
    if (j.prefs) prefs = Object.assign(prefs, j.prefs);
    LS.set('bookmarks', bookmarks); LS.set('anns', anns); LS.set('favs', favs); LS.set('saved', savedRes); LS.set('history', history); savePrefs();
    applyTheme(); toast('✅ Backup dipulihkan'); renderMore(); renderLibrary();
  } catch (e) { toast('Gagal: ' + e.message, 4000); }
}
async function restoreBuiltin() {
  prefs.removedBuiltin = []; savePrefs();
  await addBooks(DEFAULT_KITAB.map(b => ({ ...b, builtin: true })), true);
  kitabs.forEach(k => { if (DEFAULT_KITAB.some(d => d.id === k.id)) k.builtin = true; });
  toast(`${DEFAULT_KITAB.length} kitab bawaan dimuat ulang`); renderMore();
}

/* ===== Menu kitab ===== */
function bookMenu(id) {
  const b = getBook(id); if (!b) return;
  openModal(`<div class="row between"><h3>${esc(b.latin)}</h3><button class="btn btn-sm" data-act="closeModal">Tutup</button></div>
    <div class="field"><label>Judul Arab</label><input type="text" id="eAr" dir="rtl" value="${esc(b.arab)}"/></div>
    <div class="field"><label>Judul Latin</label><input type="text" id="eLa" value="${esc(b.latin)}"/></div>
    <div class="field"><label>Pengarang</label><input type="text" id="eAu" value="${esc(b.pengarang)}"/></div>
    <div class="row"><div class="field" style="flex:1"><label>Wafat (H/M)</label><input type="text" id="eWf" value="${esc(b.wafat || '')}"/></div><div class="field" style="flex:1"><label>Fan</label><input type="text" id="eFan" value="${esc(b.fan)}"/></div></div>
    <p class="muted" style="margin-bottom:10px">${b.pages.length} halaman • ID: ${esc(b.id)}</p>
    <div class="row"><button class="btn btn-primary" data-act="saveInfo" data-id="${esc(b.id)}">Simpan info</button><button class="btn" data-act="exportBook" data-id="${esc(b.id)}">Ekspor JSON</button><button class="btn btn-danger" data-act="delBook" data-id="${esc(b.id)}">Hapus kitab</button></div>`);
}

/* ===== Aksi (event delegation) ===== */
const ACT = {
  goTab: t => goTab(t.dataset.tab),
  goSet: () => { moreSeg = 'set'; goTab('more'); },
  cycleTheme: () => { prefs.theme = { light: 'sepia', sepia: 'dark', dark: 'light' }[prefs.theme]; savePrefs(); applyTheme(); },
  setTheme: t => { prefs.theme = t.dataset.t; savePrefs(); applyTheme(); $$('#modal .chip').forEach(c => c.classList.toggle('active', c.dataset.t === prefs.theme)); },
  resume: () => lastRead && openBook(lastRead.kitabId, lastRead.pageIdx),
  libReset: () => { selFan = 'Semua'; $('#libQ').value = ''; renderLibrary(); },
  setFan: t => { selFan = t.dataset.fan; renderLibrary(); },
  openBook: t => openBook(t.dataset.id, +(t.dataset.i || 0)),
  toggleFav: t => { toggleFav(t.dataset.id); },
  bookMenu: t => bookMenu(t.dataset.id),
  saveInfo: async t => { const b = getBook(t.dataset.id); Object.assign(b, { arab: $('#eAr').value.trim() || b.arab, latin: $('#eLa').value.trim() || b.latin, pengarang: $('#eAu').value.trim(), wafat: $('#eWf').value.trim(), fan: $('#eFan').value.trim() || 'Lainnya' }); await saveBook(b); closeModal(); renderLibrary(); toast('Tersimpan'); },
  exportBook: t => { const b = getBook(t.dataset.id); download(b.id + '.json', JSON.stringify(b)); },
  delBook: async t => {
    const b = getBook(t.dataset.id); if (!confirm(`Hapus “${b.latin}” beserta penanda & catatannya?`)) return;
    kitabs = kitabs.filter(k => k.id !== b.id); if (b.builtin) { prefs.removedBuiltin.push(b.id); savePrefs(); }
    bookmarks = bookmarks.filter(x => x.kitabId !== b.id); anns = anns.filter(x => x.kitabId !== b.id); favs = favs.filter(x => x !== b.id);
    tabs = tabs.filter(x => x.kitabId !== b.id); activeTab = 0;
    LS.set('bookmarks', bookmarks); LS.set('anns', anns); LS.set('favs', favs); persistTabs();
    if (lastRead && lastRead.kitabId === b.id) { lastRead = null; LS.set('lastRead', null); }
    await removeBook(b.id); closeModal(); renderLibrary(); toast('Kitab dihapus');
  },
  switchTab: t => { activeTab = +t.dataset.i; trackRead(); persistTabs(); renderReader(); },
  closeTab: (t, e) => { e.stopPropagation(); closeTab(+t.dataset.i); },
  prev: () => goPage(curTab().pageIdx - 1), next: () => goPage(curTab().pageIdx + 1),
  toggleHarakat: () => { prefs.harakat = !prefs.harakat; savePrefs(); renderReader(); },
  toggleMakna: () => { prefs.makna = !prefs.makna; savePrefs(); renderReader(); },
  openView, openToc,
  gotoPage: t => { closeModal(); goPage(+t.dataset.i); },
  jump: () => { const n = parseInt($('#jumpN').value, 10); if (n) { closeModal(); goPage(n - 1); } },
  toggleBookmark,
  copyPage: () => copyText(pageText()),
  sharePage: async () => { const s = pageText(); if (navigator.share) { try { await navigator.share({ text: s }); } catch { } } else copyText(s); },
  toggleFind: () => { const f = $('#findBar'); f.style.display = f.style.display === 'none' ? 'block' : 'none'; if (f.style.display === 'block') $('#findQ').focus(); renderReader(); },
  findNext,
  addAnn: () => annModal(null),
  editAnn: t => annModal(anns.find(a => a.id === t.dataset.id)),
  annColor: t => { $$('#annC .chip').forEach(c => { c.classList.remove('active'); c.style.outline = ''; }); t.classList.add('active'); t.style.outline = '2px solid var(--primary)'; $('#annSave').dataset.c = t.dataset.c; },
  saveAnn: t => {
    const text = $('#annT').value.trim(), note = $('#annN').value.trim(), color = t.dataset.c;
    if (!text && !note) { toast('Isi teks sorotan atau catatan'); return; }
    if (t.dataset.id) { Object.assign(anns.find(a => a.id === t.dataset.id), { text, note, color }); }
    else { const c = curTab(); anns.unshift({ id: uid(), kitabId: c.kitabId, pageIdx: c.pageIdx, text, note, color, ts: Date.now() }); }
    LS.set('anns', anns); closeModal(); renderReader();
  },
  delAnn: t => { if (!confirm('Hapus catatan ini?')) return; anns = anns.filter(a => a.id !== t.dataset.id); LS.set('anns', anns); renderReader(); },
  quick: t => { $('#gQ').value = t.dataset.q; doSearch(); },
  doSearch,
  moreRes: showMoreResults,
  openHit: t => { openBook(t.dataset.id, +t.dataset.i, true); const f = $('#findBar'); f.style.display = 'block'; $('#findQ').value = t.dataset.q; findIdx = -1; goTab('reader'); findNext(); },
  saveResult: () => { if (!lastSearch) return; savedRes.unshift({ id: uid(), q: lastSearch.q, mode: lastSearch.mode, scope: lastSearch.scope, items: lastSearch.items.slice(0, 200), ts: Date.now() }); savedRes = savedRes.slice(0, 50); LS.set('saved', savedRes); toast('Hasil disimpan ✓'); },
  runSaved: t => { const s = savedRes.find(x => x.id === t.dataset.id); $('#gQ').value = s.q; $('#gMode').value = s.mode; $('#gScope').value = s.scope; goTab('search'); doSearch(); },
  delSaved: t => { savedRes = savedRes.filter(x => x.id !== t.dataset.id); LS.set('saved', savedRes); renderMore(); },
  delBm: t => { bookmarks = bookmarks.filter(b => !(b.kitabId === t.dataset.id && b.pageIdx === +t.dataset.i)); LS.set('bookmarks', bookmarks); renderMore(); },
  clearHist: () => { history = []; LS.set('history', history); renderMore(); },
  seg: t => { moreSeg = t.dataset.s; renderMore(); },
  sample: t => { $('#aiQ').value = t.dataset.q; ask(); },
  ask: () => ask(),
  clearChat: () => { chat = []; LS.set('chat', chat); renderChat(); },
  saveWorker: () => { prefs.workerUrl = $('#wUrl').value.trim().replace(/\/$/, ''); savePrefs(); updateAiBadge(); $('#wRes').textContent = prefs.workerUrl ? '✅ URL disimpan. Klik Tes Koneksi.' : 'URL dikosongkan (mode lokal).'; },
  testWorker: async () => {
    const url = $('#wUrl').value.trim().replace(/\/$/, ''), out = $('#wRes');
    if (!url) { out.textContent = '⚠️ Masukkan URL Worker dulu.'; return; }
    out.textContent = '⏳ Menghubungi…';
    try { const d = await (await fetch(url)).json(); out.textContent = d.status === 'online' ? (d.hasApiKey ? `✅ Terhubung (model ${d.model || 'default'}); GEMINI_API_KEY terpasang.` : '⚠️ Worker online, tapi GEMINI_API_KEY belum diatur.') : '⚠️ Respons tidak dikenali.'; }
    catch (e) { out.textContent = '❌ Gagal: ' + e.message; }
  },
  showWorker: () => { const w = $('#wCode'); w.innerHTML = w.innerHTML ? '' : `<div class="code">${esc(WORKER_SRC)}</div><button class="btn btn-sm" style="margin-top:6px" data-act="copyWorker">Salin kode</button>`; },
  copyWorker: () => copyText(WORKER_SRC),
  openImport,
  pickFile: () => $('#filePick').click(),
  importPaste: async () => {
    const v = $('#iPaste').value; if (!v.trim()) { $('#iRes').textContent = 'Kotak masih kosong.'; return; }
    try { const n = await importContent(v, 'tempel', false); toast(`✅ ${n} kitab diimpor`); closeModal(); renderLibrary(); refreshFanSelect(); }
    catch (e) { $('#iRes').innerHTML = `<span style="color:var(--danger)">❌ ${esc(e.message)}</span>`; }
  },
  restoreBuiltin,
  backup: backupAll,
  restore: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => i.files[0] && restoreFile(i.files[0]); i.click(); },
  wipe: async () => {
    if (!confirm('Hapus SEMUA data (kitab, catatan, penanda, pengaturan)? Tidak bisa dibatalkan.')) return;
    if (DB.db) await DB.clear(); Object.keys(localStorage).filter(k => k.startsWith('turats_')).forEach(k => localStorage.removeItem(k)); location.reload();
  },
  closeModal
};
document.addEventListener('click', e => {
  if (e.target.id === 'modalBg') return closeModal();
  const t = e.target.closest('[data-act]'); if (!t) return;
  const f = ACT[t.dataset.act]; if (f) f(t, e);
});
$('#filePick').addEventListener('change', e => { importFiles(e.target.files); e.target.value = ''; });
$('#libQ').addEventListener('input', debounce(renderLibrary, 120));
$('#libSort').addEventListener('change', renderLibrary);
$('#gQ').addEventListener('keydown', e => e.key === 'Enter' && doSearch());
$('#aiQ').addEventListener('keydown', e => e.key === 'Enter' && ask());
$('#findQ').addEventListener('input', debounce(() => { findIdx = -1; renderReader(); }, 200));
$('#findQ').addEventListener('keydown', e => e.key === 'Enter' && findNext());
$('#pageSlider').addEventListener('input', e => goPage(+e.target.value - 1));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if (!$('#tab-reader').classList.contains('active') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || $('#modalBg').classList.contains('open') || !curTab()) return;
  if (e.key === 'ArrowRight') goPage(curTab().pageIdx + 1);
  if (e.key === 'ArrowLeft') goPage(curTab().pageIdx - 1);
});
let tx = 0, ty = 0;
$('#pageBox').addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
$('#pageBox').addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > 70 && Math.abs(dy) < 45 && !String(window.getSelection()).length && curTab()) goPage(curTab().pageIdx + (dx < 0 ? 1 : -1));
}, { passive: true });

/* ===== Boot ===== */
async function boot() {
  applyTheme();
  const dbOk = await DB.open();
  try { kitabs = dbOk ? await DB.all() : LS.get('kitabs', []); } catch { kitabs = []; }
  // migrasi dari versi lama (localStorage)
  const legacy = LS.get('kitabs_legacy_done', false) ? null : (dbOk ? LS.get('kitabs', null) : null);
  if (legacy && Array.isArray(legacy)) {
    for (const b of legacy) { try { const nb = normalizeBook(b); if (!getBook(nb.id) || !DEFAULT_KITAB.some(d => d.id === nb.id)) { if (!getBook(nb.id)) kitabs.push(nb); await saveBook(nb); } } catch { } }
    LS.set('kitabs_legacy_done', true); try { localStorage.removeItem('turats_kitabs'); } catch { }
  }
  // tambahkan kitab bawaan yang belum ada
  for (const d of DEFAULT_KITAB) {
    if (!getBook(d.id) && !(prefs.removedBuiltin || []).includes(d.id)) { const nb = normalizeBook(d, true); kitabs.push(nb); await saveBook(nb); }
  }
  kitabs.forEach(k => { if (DEFAULT_KITAB.some(d => d.id === k.id)) k.builtin = true; });
  // bersihkan data sisa dari kitab yang sudah tidak ada
  tabs = tabs.filter(t => getBook(t.kitabId));
  if (lastRead && !getBook(lastRead.kitabId)) lastRead = null;
  renderLibrary(); refreshFanSelect(); updateAiBadge();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
}
boot();
