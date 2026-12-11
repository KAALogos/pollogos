(() => {
'use strict';
const Q = window.PL_Q, ART = Object.fromEntries(window.PL_ART.map(a => [a.id, a])), CKE = window.PL_CKE;
const EPOCHS = ['Antyk', 'Biblia', 'Średniowiecze'];
const HERO = {Antyk: 'orfeusz', Biblia: 'babel', 'Średniowiecze': 'reims'};
const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, a, b, c) => n === 1 ? a : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? b : c;
const zad = n => `${n} ${plural(n, 'zadanie', 'zadania', 'zadań')}`;
const LET = 'ABCDEFGH';

// ---------- postępy (lokalnie) ----------
const KEY = 'pollogos-v2';
let stats = {}; try { stats = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch {} };
const record = (id, ok) => { const s = stats[id] || {n: 0}; stats[id] = {n: s.n + 1, last: ok}; save(); };

// ---------- obrazy ----------
const cap = a => `${a.artist ? esc(a.artist) + ', ' : ''}<i>${esc(a.title)}</i>, ${esc(a.date)}. ${esc(a.place)}${a.photo ? '. ' + esc(a.photo) : ''}`;
const img = (a, cls = '', eager = false) => `<img src="${a.file}" alt="${esc((a.artist ? a.artist + ', ' : '') + a.title)}" width="${a.width}" height="${a.height}" ${eager ? '' : 'loading="lazy"'} ${cls ? `class="${cls}"` : ''} style="object-position:${a.focus || '50% 50%'}" data-art="${a.id}">`;
function lightbox(id) {
  const a = ART[id], lb = $('#lightbox');
  lb.innerHTML = `<figure><img src="${a.file}" alt="${esc(a.title)}"><p>${cap(a)}</p></figure>`;
  lb.hidden = false; lb.onclick = () => { lb.hidden = true; lb.innerHTML = ''; };
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#lightbox').hidden) $('#lightbox').click(); });

// ---------- router ----------
const routes = {
  '': home, 'epoka': epochPage, 'sesja': sessionView, 'galeria': gallery, 'cke': cke,
  'lekcja': lesson, 'postepy': progress
};
function go() {
  const [r, ...rest] = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/');
  document.body.classList.remove('lesson');
  const nav = {'': 'home', epoka: 'home', sesja: 'home'}[r] ?? r;
  $$('.top nav a').forEach(a => a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  (routes[r] || home)(...rest);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', go);

// ---------- strona główna ----------
function home() {
  const n = e => Q.filter(q => q.epoch === e).length;
  const gal = Q.filter(q => q.mech === 'Galeria').length, rek = Q.filter(q => q.mech === 'Rękopis').length;
  app.innerHTML = `
  <section class="triptych" aria-label="Epoki">
    ${EPOCHS.map(e => { const a = ART[HERO[e]]; return `
    <a class="epanel" href="#/epoka/${e}">
      ${img(a, '', true)}
      <div class="txt"><h2>${e}</h2>
        <div class="meta"><span class="cap">${cap(a)}</span><span class="count">${zad(n(e))}</span></div>
      </div>
    </a>`; }).join('')}
  </section>
  <div class="wrap">
    <section class="home-index">
      <div><div class="kicker">Klasa IV · Matura 2027</div><h1>Biblia, antyk, średniowiecze</h1></div>
      <ol class="modes">
        <li><button data-start="mix"><span class="n">I</span><span><span class="t">Powtórka losowa</span><span class="d">12 zadań ze wszystkich epok, różne typy</span></span><span class="c">${zad(Q.length)}</span></button></li>
        <li><button data-start="rek"><span class="n">II</span><span><span class="t">Rękopis</span><span class="d">Fragment tekstu: rozpoznaj, zinterpretuj, powiąż</span></span><span class="c">${zad(rek)}</span></button></li>
        <li><button data-start="gal"><span class="n">III</span><span><span class="t">Kody kultury</span><span class="d">Obraz, rzeźba, architektura w zestawieniu z lekturą</span></span><span class="c">${zad(gal)}</span></button></li>
        <li><button data-start="open"><span class="n">IV</span><span><span class="t">Pytania jawne</span><span class="d">Argument: stanowisko, sytuacja z lektury, interpretacja, kontekst</span></span><span class="c">${zad(Q.filter(q => q.type === 'open').length)}</span></button></li>
        <li><a href="#/cke"><span class="n">V</span><span><span class="t">Zadania CKE</span><span class="d">Oficjalne arkusze i zasady oceniania</span></span><span class="c">${zad(CKE.length)}</span></a></li>
        <li><a href="#/lekcja"><span class="n">VI</span><span><span class="t">Lekcja</span><span class="d">Widok na projektor: jedno zadanie na ekran</span></span><span class="c"></span></a></li>
      </ol>
    </section>
  </div>
  <div class="strip">${['prometeusz','hiob','pieta','jezdzcy','danse','priam'].map(id => `<a href="#/galeria/${id}" aria-label="${esc(ART[id].title)}">${img(ART[id])}</a>`).join('')}</div>
  <div class="wrap"><div class="foot"><span>Reprodukcje z domeny publicznej i na licencjach Creative Commons — pełne opisy w <a href="#/galeria">Galerii</a>.</span><span>Pismo Święte: Biblia Tysiąclecia, wyd. V, Pallottinum, Poznań 2000 – cytaty w celach edukacyjnych. Przekłady (domena publiczna): Dmochowski, Morawski, Boy-Żeleński; Horacy w oryginale oraz przekładach H. Sienkiewicza, A. Asnyka i L. Rydla (Wolne Lektury).</span></div></div>`;
  $$('[data-start]').forEach(b => b.onclick = () => {
    const k = b.dataset.start;
    const pool = k === 'mix' ? Q.filter(q => q.type !== 'open') : k === 'rek' ? Q.filter(q => q.mech === 'Rękopis') : k === 'gal' ? Q.filter(q => q.mech === 'Galeria') : Q.filter(q => q.type === 'open');
    start(pool, k === 'mix' ? 12 : 999, k === 'rek');
  });
}

// ---------- strona epoki ----------
function epochPage(e) {
  if (!EPOCHS.includes(e)) return home();
  const qs = Q.filter(q => q.epoch === e || (q.epoch === 'Przekrojowe' && false));
  const works = [...new Set(qs.map(q => q.work))];
  const mechs = [...new Set(qs.map(q => q.mech))];
  const a = ART[HERO[e]];
  app.innerHTML = `
  <section class="ehero">${img(a, '', true)}
    <div class="wrap"><div class="kicker">${zad(qs.length)}</div><h1>${e}</h1><div class="cap">${cap(a)}</div></div>
  </section>
  <div class="wrap">
    <div class="works">${works.map(w => `<button data-w="${esc(w)}"><span class="w">${esc(w)}</span><span class="c">${zad(qs.filter(q => q.work === w).length)}</span></button>`).join('')}</div>
    <div class="row" style="margin-top:28px"><button class="btn primary" id="all">Wszystkie zadania · ${qs.length}</button><button class="btn" id="mix12">Losowe 12</button></div>
    <div class="chips">${mechs.map(m => `<button class="chip" data-m="${esc(m)}">${esc(m)} · ${qs.filter(q => q.mech === m).length}</button>`).join('')}</div>
  </div>`;
  $$('[data-w]').forEach(b => b.onclick = () => start(qs.filter(q => q.work === b.dataset.w), 999, true));
  $$('[data-m]').forEach(b => b.onclick = () => start(qs.filter(q => q.mech === b.dataset.m), 999));
  $('#all').onclick = () => start(qs, 999, true);
  $('#mix12').onclick = () => start(qs.filter(q => q.type !== 'open'), 12);
}

// ---------- sesja ----------
let S = null; // {list,pos,res:[]}
function start(pool, n, keepOrder) {
  if (!pool.length) return;
  const list = keepOrder ? [...pool] : shuffle(pool);
  S = {list: list.slice(0, n), pos: 0, res: []};
  prep(); location.hash = '#/sesja';
  if (location.hash === '#/sesja') sessionView();
}
function prep() {
  const q = S.list[S.pos];
  S.q = q; S.done = false; S.ok = null;
  S.opts = q.options ? shuffle(q.options) : [];
  if (q.type === 'choice') S.r = null;
  else if (q.type === 'multi' || q.type === 'error') S.r = new Set();
  else if (q.type === 'match') { S.r = Array(q.options.length).fill(null); S.right = shuffle(q.answer); S.sel = null; }
  else if (q.type === 'order') { S.r = shuffle(q.options); if (S.r.every((x, i) => x === q.answer[i])) S.r.push(S.r.shift()); }
  else if (q.type === 'sort') S.r = Array(q.items.length).fill(null);
  else S.r = '';
}
function stimHTML(q, reveal = true) {
  const st = q.stimulus; if (!st) return '';
  if (st.quote) return `<blockquote class="quote"><p>${esc(st.quote)}</p><footer>${esc(st.source)}</footer></blockquote>`;
  const arts = st.art.map(id => ART[id]);
  const capHtml = q.hideCap && !reveal
    ? `<figcaption class="cap-hidden">Podpis odsłoni się po sprawdzeniu.</figcaption>`
    : `<figcaption>${arts.map(cap).join('<br>')}</figcaption>`;
  return `<figure><div class="imgs n${arts.length}">${arts.map(a => img(a, '', true)).join('')}</div>
    ${capHtml}</figure>`;
}
function sessionView() {
  if (!S) return home();
  const q = S.q, has = !!q.stimulus;
  const kicker = q.hideWork && !S.done ? `${esc(q.epoch)} · ${esc(q.mech)}` : `${esc(q.epoch)} · ${esc(q.work)} · ${esc(q.mech)}`;
  app.innerHTML = `<div class="wrap">
    <div class="sbar"><span class="kicker">${kicker}</span><span>${S.pos + 1} / ${S.list.length}</span></div>
    <div class="prog"><i style="width:${100 * S.pos / S.list.length}%"></i></div>
    <article class="task ${has ? 'has-stim' : 'no-stim'}">
      ${has ? `<aside class="stim">${stimHTML(q, S.done)}</aside>` : ''}
      <section>
        <h1 class="prompt">${esc(q.prompt)}</h1>
        <div id="resp"></div>
        <div id="fb" aria-live="polite"></div>
        <div class="act">
          <button class="btn" id="end">Zakończ</button>
          <div class="row"><button class="btn" id="skip">Pomiń</button><button class="btn primary" id="go"></button></div>
        </div>
      </section>
    </article></div>`;
  $$('.stim img').forEach(i => i.onclick = () => lightbox(i.dataset.art));
  $('#end').onclick = summary;
  $('#skip').onclick = () => { S.res.push({q, ok: null}); next(); };
  drawResp(); syncGo();
}
function syncGo() {
  const b = $('#go');
  if (S.done) { b.textContent = S.pos === S.list.length - 1 ? 'Podsumowanie' : 'Dalej →'; b.disabled = false; b.onclick = next; $('#skip').hidden = true; $('#end').hidden = S.pos === S.list.length - 1; return; }
  b.textContent = S.q.type === 'open' ? 'Pokaż wzór i kryteria' : 'Sprawdź';
  b.disabled = !ready(); b.onclick = check;
}
function ready() {
  const q = S.q, r = S.r;
  if (q.type === 'choice') return r !== null;
  if (q.type === 'multi' || q.type === 'error') return r.size > 0;
  if (q.type === 'match' || q.type === 'sort') return r.every(x => x !== null);
  if (q.type === 'fill') return r.trim().length > 0;
  return true;
}
function drawResp() {
  const q = S.q, el = $('#resp'), d = S.done;
  if (q.type === 'choice' || q.type === 'multi' || q.type === 'error') {
    const multi = q.type !== 'choice', ans = [].concat(q.answer);
    const showHint = multi && !(q.type === 'error' && /błędne|fałszywe|błędy/i.test(q.prompt));
    el.innerHTML = (showHint ? `<p class="hint">${q.type === 'error' ? 'Zaznacz wszystkie błędne zdania.' : 'Zaznacz wszystkie poprawne odpowiedzi.'}</p>` : '') +
      `<div class="opts" role="${multi ? 'group' : 'radiogroup'}">${S.opts.map((o, i) => {
        const on = multi ? S.r.has(o) : S.r === o;
        let c = on ? 'on' : '';
        if (d) c = ans.includes(o) ? 'ok' : on ? 'no' : '';
        return `<button class="opt ${c}" data-i="${i}" ${multi ? `aria-pressed="${on}"` : `role="radio" aria-checked="${on}"`} ${d ? 'disabled' : ''}><span class="l">${LET[i]}</span><span>${esc(o)}</span></button>`;
      }).join('')}</div>`;
    $$('.opt', el).forEach(b => b.onclick = () => {
      const o = S.opts[+b.dataset.i];
      if (multi) S.r.has(o) ? S.r.delete(o) : S.r.add(o); else S.r = o;
      drawResp(); syncGo(); $(`.opt[data-i="${b.dataset.i}"]`, el)?.focus();
    });
  } else if (q.type === 'match') {
    const num = j => S.r.indexOf(S.right[j]);
    el.innerHTML = `<p class="hint">Wybierz element z lewej, potem pasujący z prawej. Kliknij parę, aby ją rozłączyć.</p>
    <div class="match"><div class="col">${q.options.map((o, i) => {
      let c = S.r[i] !== null ? 'paired' : ''; if (S.sel === i) c += ' sel';
      if (d) c = 'paired ' + (S.r[i] === q.answer[i] ? 'ok' : 'no');
      return `<button class="mi ${c}" data-l="${i}" ${d ? 'disabled' : ''}><span class="b">${i + 1}</span>${esc(o)}</button>`;
    }).join('')}</div><div class="col">${S.right.map((o, j) => {
      const k = num(j); let c = k >= 0 ? 'paired' : '';
      if (d) c = k >= 0 && q.answer[k] === o ? 'paired ok' : 'paired no';
      return `<button class="mi ${c}" data-r="${j}" ${d ? 'disabled' : ''}><span class="b">${k >= 0 ? k + 1 : ''}</span>${esc(o)}</button>`;
    }).join('')}</div></div>`;
    $$('[data-l]', el).forEach(b => b.onclick = () => { const i = +b.dataset.l; if (S.r[i] !== null) S.r[i] = null; S.sel = i; drawResp(); syncGo(); $(`[data-l="${i}"]`, el)?.focus(); });
    $$('[data-r]', el).forEach(b => b.onclick = () => {
      const j = +b.dataset.r, v = S.right[j], k = S.r.indexOf(v);
      if (S.sel === null) { if (k >= 0) { S.r[k] = null; drawResp(); syncGo(); } return; }
      if (k >= 0) S.r[k] = null;
      S.r[S.sel] = v; const nx = S.r.findIndex(x => x === null); S.sel = nx >= 0 ? nx : null;
      drawResp(); syncGo(); $(`[data-r="${j}"]`, el)?.focus();
    });
    if (S.sel === null && !d && S.r.every(x => x === null)) { S.sel = 0; $('[data-l="0"]', el).classList.add('sel'); }
  } else if (q.type === 'order') {
    el.innerHTML = `<p class="hint">Ustaw w kolejności od najwcześniejszego.</p><div class="ord">${S.r.map((o, i) => {
      const c = d ? (o === q.answer[i] ? 'ok' : 'no') : '';
      return `<div class="oi ${c}"><span class="n">${i + 1}</span><span>${esc(o)}</span>${d ? '<span></span>' : `<span class="mv"><button data-i="${i}" data-d="-1" aria-label="W górę" ${i === 0 ? 'disabled' : ''}>↑</button><button data-i="${i}" data-d="1" aria-label="W dół" ${i === S.r.length - 1 ? 'disabled' : ''}>↓</button></span>`}</div>`;
    }).join('')}</div>`;
    $$('.mv button', el).forEach(b => b.onclick = () => { const i = +b.dataset.i, j = i + +b.dataset.d; [S.r[i], S.r[j]] = [S.r[j], S.r[i]]; drawResp(); $(`.mv button[data-i="${j}"][data-d="${b.dataset.d}"]`, el)?.focus() || $(`.mv button[data-i="${j}"]`, el)?.focus(); });
  } else if (q.type === 'sort') {
    el.innerHTML = `<div class="sorts">${q.items.map((it, i) => {
      const c = d ? (S.r[i] === q.answer[i] ? 'ok' : 'no') : '';
      return `<div class="si ${c}"><span>${esc(it)}</span><span class="seg" role="radiogroup" aria-label="${esc(it)}">${q.bins.map(b => `<button role="radio" aria-checked="${S.r[i] === b}" class="${S.r[i] === b ? 'on' : ''}" data-i="${i}" data-b="${esc(b)}" ${d ? 'disabled' : ''}>${esc(b)}</button>`).join('')}</span></div>`;
    }).join('')}</div>`;
    $$('.seg button', el).forEach(b => b.onclick = () => { S.r[+b.dataset.i] = b.dataset.b; drawResp(); syncGo(); });
  } else if (q.type === 'fill') {
    el.innerHTML = `<div class="fill"><input type="text" autocomplete="off" spellcheck="false" aria-label="Odpowiedź" placeholder="Wpisz pojęcie" value="${esc(S.r)}" ${d ? 'disabled' : ''}></div>`;
    const inp = $('input', el); inp.oninput = () => { S.r = inp.value; syncGo(); }; inp.onkeydown = e => { if (e.key === 'Enter' && ready()) check(); };
    if (!d) inp.focus();
  } else if (q.type === 'open') {
    el.innerHTML = `<textarea aria-label="Twoja odpowiedź" placeholder="Zapisz odpowiedź lub przygotuj ją ustnie." ${d ? 'readonly' : ''}>${esc(S.r)}</textarea>`;
    const t = $('textarea', el); t.oninput = () => S.r = t.value;
  }
}
const norm = s => s.toLocaleLowerCase('pl').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/[^a-z ]/g, '').trim();
function fillOk(q, v) {
  const x = norm(v);
  return q.answer.some(a => { const y = norm(a); if (x === y) return true; const stem = y.slice(0, Math.max(4, y.length - 1)); return x.startsWith(stem) && x.length <= y.length + 3; });
}
function grade(q, r) {
  if (q.type === 'choice') return r === q.answer;
  if (q.type === 'multi' || q.type === 'error') return r.size === q.answer.length && q.answer.every(a => r.has(a));
  if (q.type === 'match' || q.type === 'order' || q.type === 'sort') return q.answer.every((a, i) => r[i] === a);
  if (q.type === 'fill') return fillOk(q, r);
  return null;
}
function solutionHTML(q) {
  if (q.type === 'match') return `<ul class="sol">${q.options.map((o, i) => `<li>${esc(o)} → ${esc(q.answer[i])}</li>`).join('')}</ul>`;
  if (q.type === 'sort') return `<ul class="sol">${q.bins.map(b => `<li><b>${esc(b)}:</b> ${q.items.filter((_, i) => q.answer[i] === b).map(esc).join('; ')}</li>`).join('')}</ul>`;
  if (q.type === 'order') return `<ol class="sol">${q.answer.map(a => `<li>${esc(a)}</li>`).join('')}</ol>`;
  if (q.type === 'fill') return `<p class="sol">${esc(q.answer[0])}</p>`;
  return '';
}
function check() {
  const q = S.q; S.done = true;
  const ok = grade(q, S.r); S.ok = ok;
  if (ok !== null) { record(q.id, ok); S.res.push({q, ok}); }
  drawResp();
  if (q.hideWork) $('.sbar .kicker').textContent = `${q.epoch} · ${q.work} · ${q.mech}`;
  if (q.hideCap && $('.stim')) {
    $('.stim').innerHTML = stimHTML(q, true);
    $$('.stim img').forEach(i => i.onclick = () => lightbox(i.dataset.art));
  }
  const fb = $('#fb');
  if (q.type === 'open') {
    fb.innerHTML = `<div class="fb"><h2>Wzór odpowiedzi</h2><p class="model">${esc(q.model)}</p><p>${esc(q.explain)}</p>
      <ul class="crit">${q.criteria.map((c, i) => `<li><label><input type="checkbox" data-c="${i}"> ${esc(c)}</label></li>`).join('')}</ul>
      <p id="critsum">Zaznacz kryteria spełnione w twojej odpowiedzi.</p></div>`;
    const upd = () => { const n = $$('[data-c]:checked', fb).length; $('#critsum').textContent = `Spełnione kryteria: ${n} z ${q.criteria.length}.`; S.crit = n; };
    $$('[data-c]', fb).forEach(c => c.onchange = upd);
    S.res.push({q, ok: null, open: true});
  } else {
    fb.innerHTML = `<div class="fb"><h2 class="${ok ? 'ok' : 'no'}">${ok ? 'Dobrze' : 'Nie tym razem'}</h2>${ok ? '' : solutionHTML(q)}<p>${esc(q.explain)}</p></div>`;
  }
  syncGo(); $('#go').focus();
}
function next() {
  if (S.pos + 1 < S.list.length) { S.pos++; prep(); sessionView(); window.scrollTo({top: 0}); }
  else summary();
}
function summary() {
  if (!S) return home();
  $$('.top nav a').forEach(a => a.removeAttribute('aria-current'));
  const graded = S.res.filter(r => r.ok !== null), good = graded.filter(r => r.ok).length, bad = graded.filter(r => !r.ok);
  app.innerHTML = `<div class="wrap sum"><h1 class="sr">Podsumowanie sesji</h1><div class="kicker">Podsumowanie</div>
    <div class="big">${good}<span style="font-size:.4em;color:var(--muted)"> / ${graded.length}</span></div>
    <p class="muted">${graded.length ? 'zadań rozwiązanych poprawnie' : 'Brak zadań sprawdzanych automatycznie.'}${S.res.some(r => r.open) ? ' Zadania otwarte oceniasz według kryteriów.' : ''}</p>
    ${bad.length ? `<h2 style="font-size:30px;margin-top:40px">Do powtórki</h2><ul class="list">${bad.map(r => `<li><span>${esc(r.q.prompt)}</span><span class="muted">${esc(r.q.work)}</span></li>`).join('')}</ul>` : ''}
    <div class="row" style="margin-top:30px">${bad.length ? '<button class="btn primary" id="again">Powtórz błędne</button>' : ''}<a class="btn" href="#/">Powtórka</a><a class="btn" href="#/postepy">Postępy</a></div></div>`;
  if (bad.length) $('#again').onclick = () => start(bad.map(r => r.q), 999);
  history.replaceState(null, '', '#/podsumowanie');
}

// ---------- galeria ----------
let gFilter = 'Wszystkie';
function gallery(id) {
  if (id && ART[id]) return artDetail(ART[id]);
  const list = window.PL_ART.filter(a => a.id !== 'sad' && (gFilter === 'Wszystkie' || a.epoch === gFilter));
  app.innerHTML = `<div class="wrap"><div class="ghead"><div><div class="kicker">${list.length} ${plural(list.length, 'dzieło', 'dzieła', 'dzieł')}</div><h1>Galeria</h1></div>
    <div class="gfil">${['Wszystkie', ...EPOCHS].map(f => `<button class="chip ${f === gFilter ? 'on' : ''}" data-f="${f}">${f}</button>`).join('')}</div></div>
    <div class="grid">${list.map(a => `<button class="card" data-id="${a.id}">${img(a)}<div class="t">${esc(a.title)}</div><div class="a">${esc(a.artist || a.place)}${a.date ? ', ' + esc(a.date) : ''}</div></button>`).join('')}</div></div>`;
  $$('[data-f]').forEach(b => b.onclick = () => { gFilter = b.dataset.f; gallery(); });
  $$('.card').forEach(c => c.onclick = () => location.hash = '#/galeria/' + c.dataset.id);
}
function artDetail(a) {
  const qs = Q.filter(q => q.stimulus?.art?.includes(a.id) || (a.id === 'deesis' && false));
  const lic = a.license === 'Public domain' ? 'domena publiczna' : a.license;
  app.innerHTML = `<div class="wrap"><a class="back" href="#/galeria">← Galeria</a><div class="detail">
    <div class="im">${img(a, '', true)}</div>
    <div><div class="kicker">${esc(a.epoch)}</div><h1>${esc(a.title)}</h1><div class="muted">${esc(a.artist)}</div>
      <dl><dt>Data</dt><dd>${esc(a.date)}</dd><dt>Miejsce</dt><dd>${esc(a.place)}</dd>${a.photo ? `<dt>Zdjęcie</dt><dd>${esc(a.photo.replace(/^fot\. /, ''))}</dd>` : ''}
      <dt>Licencja</dt><dd>${a.licenseUrl ? `<a href="${esc(a.licenseUrl)}" target="_blank" rel="noopener">${esc(lic)}</a>` : esc(lic)}${a.license.includes('CC BY-SA') ? ' (zmniejszone)' : ''}</dd>
      <dt>Źródło</dt><dd><a href="${esc(a.source)}" target="_blank" rel="noopener">Wikimedia Commons</a></dd></dl>
      ${qs.map(q => `<div class="q"><div class="kicker">${esc(q.work)}</div><p class="qq">${esc(q.prompt)}</p>
        <details class="reveal"><summary>Odpowiedź</summary><p>${esc(q.type === 'match' ? q.options.map((o, i) => o + ' → ' + q.answer[i]).join('; ') : [].concat(q.answer ?? q.model).join('; '))}</p><p class="muted">${esc(q.explain)}</p></details>
        <button class="btn" style="margin-top:14px" data-q="${q.id}">Rozwiąż jako zadanie</button></div>`).join('')}
    </div></div></div>`;
  $('.detail .im img').onclick = () => lightbox(a.id);
  $$('[data-q]').forEach(b => b.onclick = () => start(Q.filter(q => q.id === b.dataset.q), 1));
}

// ---------- CKE ----------
function cke() {
  app.innerHTML = `<div class="wrap cke"><div class="ghead"><div><div class="kicker">Arkusze CKE · formuła 2023 · poziom podstawowy</div><h1>Zadania CKE</h1></div></div>
    <p class="muted" style="max-width:720px;margin:0 0 20px">Zadania z części historycznoliterackiej. Rozwiąż w arkuszu, potem porównaj z zasadami oceniania CKE.</p>
    ${EPOCHS.map(e => { const l = CKE.filter(t => t.epoch === e); return l.length ? `<h2 style="font-size:30px;margin:40px 0 4px">${e}</h2>${l.map(t => `
      <div class="cke-row"><div class="y">${t.year}<small>${t.session} · zadanie ${t.task} · ${t.points} pkt</small></div>
        <div><h3>${esc(t.work)}</h3><p>${esc(t.skill)}</p><p class="muted" style="color:var(--dim)">${esc(t.material)} · ${esc(t.code)}</p></div>
        <div class="links"><a class="btn" href="${t.sheet}" target="_blank" rel="noopener">Arkusz (PDF)</a><a class="btn" href="${t.rules}" target="_blank" rel="noopener">Zasady oceniania</a></div></div>`).join('')}` : ''; }).join('')}
  </div>`;
}

// ---------- postępy ----------
function progress() {
  const eps = [...EPOCHS, 'Przekrojowe'];
  const bad = Q.filter(q => stats[q.id]?.last === false);
  app.innerHTML = `<div class="wrap sum"><div class="kicker">Zapisane na tym urządzeniu</div><h1>Postępy</h1>
    <p class="muted" style="margin-top:10px">Licznik obejmuje ${Q.filter(q=>q.type!=='open').length} zadań sprawdzanych automatycznie (${Q.filter(q=>q.type==='open').length} pytań jawnych oceniasz według kryteriów).</p>
    <div class="bars">${eps.map(e => { const all = Q.filter(q => q.epoch === e && q.type !== 'open'), ok = all.filter(q => stats[q.id]?.last === true).length; return `<div><div class="e">${e}</div><div class="v">${ok} z ${all.length}</div><div class="bar"><i style="width:${all.length ? 100 * ok / all.length : 0}%"></i></div></div>`; }).join('')}</div>
    ${bad.length ? `<h2 style="font-size:30px">Do powtórki</h2><ul class="list">${bad.map(q => `<li><span>${esc(q.prompt)}</span><span class="muted">${esc(q.work)}</span></li>`).join('')}</ul>` : '<p class="muted">Brak błędnych odpowiedzi do powtórki.</p>'}
    <div class="row" style="margin-top:24px">${bad.length ? '<button class="btn primary" id="rep">Powtórz błędne</button>' : ''}<button class="btn" id="clr">Wyczyść postępy</button></div></div>`;
  if (bad.length) $('#rep').onclick = () => start(bad, 999);
  $('#clr').onclick = () => { if (confirm('Usunąć zapisane postępy z tego urządzenia?')) { stats = {}; save(); progress(); } };
}

// ---------- lekcja (projektor) ----------
const SETS = [
  {k: 'diag', t: 'Diagnoza na start', d: '6 krótkich zadań z trzech epok', pick: () => { const p = Q.filter(q => q.type === 'choice' && !q.stimulus); return EPOCHS.flatMap(e => shuffle(p.filter(q => q.epoch === e)).slice(0, 2)); }},
  {k: 'gal', t: 'Kody kultury', d: 'Dzieła sztuki i lektury', pick: () => shuffle(Q.filter(q => q.mech === 'Galeria')).slice(0, 8)},
  {k: 'rek', t: 'Rękopis', d: 'Fragmenty tekstów', pick: () => shuffle(Q.filter(q => q.mech === 'Rękopis')).slice(0, 8)},
  {k: 'tryb', t: 'Trybunał i segregator', d: 'Racje, style, postawy', pick: () => Q.filter(q => q.type === 'sort' || q.mech === 'Co nie pasuje?' || q.mech === 'Fałszerz' && q.id === 'F01')},
  {k: 'open', t: 'Pytania jawne', d: 'Do dyskusji w parach', pick: () => shuffle(Q.filter(q => q.type === 'open' && q.id >= 'Q063')).slice(0, 6)},
  {k: 'mix', t: 'Losowy przegląd', d: '10 zadań, wszystkie typy', pick: () => shuffle(Q.filter(q => q.type !== 'open')).slice(0, 10)}
];
let L = null, tick = null;
function lesson(k) {
  clearInterval(tick);
  const set = SETS.find(s => s.k === k);
  if (!set) {
    app.innerHTML = `<div class="wrap lsel"><div class="kicker">Widok na projektor</div><h1>Lekcja</h1>
      <ol class="modes">${SETS.map((s, i) => `<li><button data-k="${s.k}"><span class="n">${'I II III IV V VI'.split(' ')[i]}</span><span><span class="t">${s.t}</span><span class="d">${s.d}</span></span><span class="c"></span></button></li>`).join('')}</ol>
      <p class="muted" style="margin-top:24px">Spacja lub Enter — odsłoń rozwiązanie · strzałki — następne i poprzednie · Esc — wyjście</p></div>`;
    $$('[data-k]').forEach(b => b.onclick = () => location.hash = '#/lekcja/' + b.dataset.k);
    return;
  }
  L = {list: set.pick(), pos: 0, show: false, t0: Date.now(), name: set.t};
  document.body.classList.add('lesson');
  drawLesson();
  tick = setInterval(() => { const c = $('.clock'); if (!c) return clearInterval(tick); const s = Math.floor((Date.now() - L.t0) / 1000); c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
}
function drawLesson() {
  const q = L.list[L.pos], has = !!q.stimulus, sh = L.show;
  if (!L.opts || L.optsFor !== q.id) { L.opts = q.options && q.type !== 'match' && q.type !== 'order' ? shuffle(q.options) : q.options; L.optsFor = q.id; }
  let body = '';
  if (['choice', 'multi', 'error'].includes(q.type)) {
    const ans = [].concat(q.answer);
    body = `<div class="opts">${L.opts.map((o, i) => `<div class="opt ${sh && ans.includes(o) ? 'ok' : ''}"><span class="l">${LET[i]}</span><span>${esc(o)}</span></div>`).join('')}</div>`;
  } else if (q.type === 'match') {
    body = sh ? `<ul class="lsol">${q.options.map((o, i) => `<li>${esc(o)} → ${esc(q.answer[i])}</li>`).join('')}</ul>`
      : `<div class="match"><div class="col">${q.options.map((o, i) => `<div class="mi"><span class="b">${i + 1}</span>${esc(o)}</div>`).join('')}</div><div class="col">${shuffleFixed(q).map((o, j) => `<div class="mi"><span class="b">${LET[j]}</span>${esc(o)}</div>`).join('')}</div></div>`;
  } else if (q.type === 'order') {
    body = `<ol class="lsol">${(sh ? q.answer : shuffleFixed(q)).map(o => `<li>${esc(o)}</li>`).join('')}</ol>`;
  } else if (q.type === 'sort') {
    body = sh ? `<ul class="lsol">${q.bins.map(b => `<li><b>${esc(b)}:</b> ${q.items.filter((_, i) => q.answer[i] === b).map(esc).join('; ')}</li>`).join('')}</ul>`
      : `<ul class="lsol">${q.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul><p class="lexp">Kategorie: ${q.bins.map(esc).join(' / ')}</p>`;
  } else if (q.type === 'fill') {
    body = sh ? `<p class="prompt" style="color:var(--gold2)">${esc(q.answer[0])}</p>` : '';
  } else if (q.type === 'open') {
    body = sh ? `<ul class="lsol">${q.criteria.map(c => `<li>${esc(c)}</li>`).join('')}</ul><p class="lexp">${esc(q.model)}</p>` : '';
  }
  app.innerHTML = `<div class="lstage">
    <div class="lt"><span class="kicker">${q.hideWork && !sh ? esc(L.name) : `${esc(L.name)} · ${esc(q.work)}`}</span><span class="clock">0:00</span></div>
    <div class="lbody ${has ? 'has-stim' : ''}">${has ? `<aside class="stim">${stimHTML(q, sh)}</aside>` : ''}
      <section><h1 class="prompt">${esc(q.prompt)}</h1>${body}${sh && q.type !== 'open' ? `<p class="lexp">${esc(q.explain)}</p>` : ''}</section></div>
    <div class="lbar"><button class="btn" id="lx">Zakończ</button><span>${L.pos + 1} / ${L.list.length}</span>
      <div class="row"><button class="btn" id="lp" ${L.pos === 0 ? 'disabled' : ''}>←</button><button class="btn primary" id="ls">${sh ? 'Dalej →' : 'Odsłoń'}</button></div></div></div>`;
  $$('.stim img').forEach(i => i.onclick = () => lightbox(i.dataset.art));
  $('#lx').onclick = () => { location.hash = '#/lekcja'; };
  $('#lp').onclick = () => lessonMove(-1);
  $('#ls').onclick = () => sh ? lessonMove(1) : (L.show = true, drawLesson());
}
const fixed = {};
function shuffleFixed(q) { return fixed[q.id] ??= shuffle(q.type === 'match' ? q.answer : q.options); }
function lessonMove(d) {
  const p = L.pos + d; if (p < 0) return;
  if (p >= L.list.length) { location.hash = '#/lekcja'; return; }
  L.pos = p; L.show = false; L.t0 = Date.now(); drawLesson();
}
document.addEventListener('keydown', e => {
  if (!document.body.classList.contains('lesson') || !L || !$('.lstage')) return;
  if (!$('#lightbox').hidden) return;
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!L.show) { L.show = true; drawLesson(); } else lessonMove(1); }
  else if (e.key === 'ArrowRight') lessonMove(1);
  else if (e.key === 'ArrowLeft') lessonMove(-1);
  else if (e.key === 'Escape') location.hash = '#/lekcja';
});

go();
})();
