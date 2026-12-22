const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('tresmaices.' + k)) ?? d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem('tresmaices.' + k, JSON.stringify(v)); } catch {} };
const fresh = () => ({ table: 7, seats: 3, me: 1, corn: 'white', lines: [], rounds: [], avoid: [], veg: false, out: [], call: 0, bill: null, sample: SAMPLE.map(x => x.status), next: 1 });
let lang = load('lang', /^zh/i.test(navigator.language || 'zh') ? 'zh' : 'en'), S = { ...fresh(), ...load('state', {}) };
let pick = null, fresh_id = 0, lastFocus = null;
const L = () => lang === 'zh' ? 0 : 1;
const t = (k, v = {}) => T[k][L()].replace(/\{(\w)\}/g, (_, x) => v[x]);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = p => '£' + (p / 100).toFixed(2);
const dish = id => MENU.find(m => m.id === id);
const img = (m, corn = S.corn, small) => `assets/${m.id}${m.taco ? '-' + (corn || 'white') : ''}${small ? '-s' : ''}.webp`;
const list = a => a.map(x => ALLERGENS[x][lang]).join(lang === 'zh' ? '、' : ', ');
const name = m => lang === 'zh' ? m.zh : m.es;
const clash = m => m.has.filter(x => S.avoid.includes(x));
const seat = n => n ? t('seat', { n }) : t('share');
const sum = a => a.reduce((x, y) => x + y, 0);
const drafts = () => S.lines.filter(l => !l.round), sent = () => S.lines.filter(l => l.round);
const save = () => { keep('state', S); render(); };
const say = m => { const e = $('#toast'); e.textContent = m; e.className = 'on'; clearTimeout(say.t); say.t = setTimeout(() => e.className = '', 3200); };

// Divide pence by weight so the parts always add up to the whole.
function share(total, w) {
  const all = sum(w); if (!all) return w.map(() => 0);
  const raw = w.map(x => total * x / all), out = raw.map(Math.floor);
  raw.map((x, i) => [x - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, total - sum(out)).forEach(([, i]) => out[i]++);
  return out;
}
function split(mode, service) {
  const lines = sent(), sub = sum(lines.map(l => l.price * l.qty)), n = S.seats;
  let parts;
  if (mode === 0) parts = [sub];
  else if (mode === 1) parts = share(sub, Array(n).fill(1));
  else {
    parts = Array(n).fill(0); let pool = 0;
    lines.forEach(l => { if (l.who && l.who <= n) parts[l.who - 1] += l.price * l.qty; else pool += l.price * l.qty; });
    share(pool, Array(n).fill(1)).forEach((x, i) => parts[i] += x);
  }
  const tip = service ? share(Math.round(sub * .1), parts) : parts.map(() => 0);
  return parts.map((x, i) => x + tip[i]);
}

// Seats sit around the table; dishes settle near whoever ordered them.
const angle = n => Math.PI / 2 + (n - 1) / S.seats * Math.PI * 2;
function settle(lines) {
  const base = Math.min(17, Math.sqrt(1420 / Math.max(.1, sum(lines.map(l => dish(l.dish).size ** 2)))));
  const p = lines.map((l, i) => { const r = base * dish(l.dish).size, a = l.who ? angle(l.who) : i * 2.4, d = l.who ? 30 : 3; return { r, tx: Math.cos(a) * d + Math.sin(i * 9) * .6, ty: Math.sin(a) * d + Math.cos(i * 7) * .6 }; });
  p.forEach(o => { o.x = o.tx; o.y = o.ty; });
  for (let k = 0; k < 260; k++) {
    p.forEach(o => { if (k < 170) { o.x += (o.tx - o.x) * .05; o.y += (o.ty - o.y) * .05; } });
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
      const a = p[i], b = p[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, gap = a.r + b.r + .6 - d;
      if (gap > 0) { const u = gap / 2 / d; a.x -= dx * u; a.y -= dy * u; b.x += dx * u; b.y += dy * u; }
    }
    p.forEach(o => { const d = Math.hypot(o.x, o.y), m = 48 - o.r; if (d > m) { o.x *= m / d; o.y *= m / d; } });
  }
  return p;
}
const SPAN = { esquites: .86, jamaica: .55, horchata: .55, guac: .74 };
function round(mini) {
  const p = settle(S.lines);
  return S.lines.map((l, i) => {
    const m = dish(l.dish), o = p[i], w = o.r * 2 / (SPAN[l.dish] || .92);
    return `<span class="on-table${l.id === fresh_id && !mini ? ' drop' : ''}" style="left:${50 + o.x}%;top:${50 + o.y}%;width:${w}%"><img src="${img(m, l.corn, true)}" alt="" width="260" height="260">${mini ? '' : `<b>${l.who || t('shareTag')}${l.qty > 1 ? ' ×' + l.qty : ''}</b>`}</span>`;
  }).join('');
}

// ---- menu
const tagLine = m => {
  const bad = clash(m), w = [];
  if (bad.length) w.push(`<strong class="bad">${t('contains', { x: list(bad) })}</strong>`);
  if (S.veg && !m.veg) w.push(`<strong class="bad">${t('notVeg')}</strong>`);
  if (m.veg) w.push(`<span>${t(m.veg)}</span>`);
  return w.length ? `<p class="tags">${w.join('')}</p>` : '';
};
const dishHTML = m => {
  const out = S.out.includes(m.id), dim = clash(m).length || (S.veg && !m.veg);
  return `<li class="dish${out ? ' out' : ''}${dim ? ' dim' : ''}" data-id="${m.id}">
  <div class="pic"><img src="${img(m)}" alt="" width="720" height="720" loading="${m.sec === 'tacos' ? 'eager' : 'lazy'}"></div>
  <div class="say"><h3>${lang === 'zh' ? `${m.zh}<small lang="es">${m.es}</small>` : `<span lang="es">${m.es}</span>`}</h3><p>${m.d[lang]}</p>${tagLine(m)}
  <div class="buy"><b class="price">${money(m.p)}</b>${out ? `<span class="gone">${t('sold')}</span>` : `<button type="button" class="btn" data-act="open" data-v="${m.id}" data-k="open-${m.id}" aria-label="${t('add')}${lang === 'zh' ? '：' : ' '}${name(m)}">${t('add')}</button>`}</div></div></li>`;
};
const cornPick = (k, cur) => `<div class="corn" role="group" aria-label="${t('whichCorn')}">${Object.entries(CORN).map(([c, x]) => `<button type="button" data-act="${k}" data-v="${c}" data-k="${k}-${c}" aria-pressed="${cur === c}"><i class="${c}"></i>${x[lang]}</button>`).join('')}</div>`;
function menuHTML() {
  return `<section class="hero"><div class="walls" aria-hidden="true"><i></i><i></i></div><img class="plate" src="assets/pastor-blue.webp" alt="" width="720" height="720" fetchpriority="high">
  <div class="words"><h1>${t('h1')}</h1><p class="lead">${t('lead')}</p>
  <div class="sit"><b class="num">${t('tableNo', { n: S.table })}</b><div class="count" role="group" aria-label="${t('howMany')}"><span>${t('howMany')}</span><button type="button" data-act="seats" data-v="-1" data-k="s-" aria-label="${t('fewer')}" ${S.seats < 2 || S.bill ? 'disabled' : ''}>−</button><output>${S.seats}</output><button type="button" data-act="seats" data-v="1" data-k="s+" aria-label="${t('more')}" ${S.seats > 7 || S.bill ? 'disabled' : ''}>+</button></div></div>
  <a class="btn big" href="#tacos" data-act="jump" data-v="tacos">${t('seeMenu')}</a></div></section>
  <nav class="jump" aria-label="${t('seeMenu')}"><div>${SECTIONS.map(s => `<a href="#${s.id}" data-act="jump" data-v="${s.id}">${lang === 'zh' ? s.zh : s.es}</a>`).join('')}</div><button type="button" data-act="filter" data-k="filter">${t('filter')}${S.avoid.length + S.veg ? ` <b>${S.avoid.length + S.veg}</b>` : ''}</button></nav>
  ${SECTIONS.map(s => `<section class="wall ${s.id}" id="${s.id}" tabindex="-1"><header><h2>${lang === 'zh' ? `${s.zh}<small lang="es">${s.es}</small>` : `<span lang="es">${s.es}</span>`}</h2>${s.note[lang] ? `<p>${s.note[lang]}</p>` : ''}${s.id === 'tacos' ? cornPick('corn', S.corn) + `<p class="cnote" aria-live="polite">${CORN[S.corn].note[lang]}</p>` : ''}</header><ul>${MENU.filter(m => m.sec === s.id).map(dishHTML).join('')}</ul></section>`).join('')}
  <section class="story"><img src="assets/tortillas.webp" alt="${t('cornAlt')}" width="720" height="720" loading="lazy"><div><h2>${t('cornT')}</h2><ol>${T.cornP[L()].map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol><p class="warn">${t('kitchenWarn')}</p></div></section>`;
}

// ---- the table
const opts = (l) => [l.corn && CORN[l.corn][lang] + (lang === 'en' ? ' corn' : ''), l.heat != null && HEAT[l.heat][lang], seat(l.who)].filter(Boolean).join(lang === 'zh' ? '，' : ', ');
const lineHTML = l => {
  const m = dish(l.dish), d = !l.round;
  return `<li><div><b>${l.qty > 1 ? l.qty + ' × ' : ''}${name(m)}</b><p>${opts(l)}${l.note ? `<br>${esc(l.note)}` : ''}</p>${d && S.out.includes(l.dish) ? `<p class="bad">${t('soldLine')}</p>` : ''}</div><span class="price">${money(l.price * l.qty)}</span>${d ? `<button type="button" class="plain" data-act="drop" data-v="${l.id}" aria-label="${t('remove')} ${name(m)}">${t('remove')}</button>` : ''}</li>`;
};
function tableHTML() {
  const d = drafts(), total = sum(S.lines.map(l => l.price * l.qty));
  return `<div class="thead"><h2>${t('yourTable')}</h2><button type="button" class="plain shut" data-act="shut">${t('close')}</button></div>
  <div class="round-wrap"><div class="round">${S.lines.length ? round() : `<p>${t('empty')}</p>`}</div>${Array.from({ length: S.seats }, (_, i) => { const a = angle(i + 1); return `<button type="button" class="seat" style="left:${50 + Math.cos(a) * 44}%;top:${50 + Math.sin(a) * 44}%" data-act="me" data-v="${i + 1}" data-k="me-${i + 1}" aria-pressed="${S.me === i + 1}" aria-label="${t('orderFor')} ${seat(i + 1)}">${i + 1}</button>`; }).join('')}</div>
  <p class="for">${t('orderFor')}${lang === 'zh' ? '：' : ': '}<b>${seat(S.me)}</b> <button type="button" class="plain" data-act="me" data-v="0" data-k="me-0" aria-pressed="${S.me === 0}">${t('share')}</button></p>
  ${d.length ? `<h3>${t('notSent')}</h3><ul class="lines">${d.map(lineHTML).join('')}</ul><button type="button" class="btn big" data-act="send" data-k="send">${t('send')}</button>` : ''}
  ${[...S.rounds].reverse().map(r => `<h3>${t('round', { n: r.n })}</h3><p class="steps s${r.status}" role="status"><i></i><i></i><i></i><b>${T.st[L()][r.status]}</b></p><ul class="lines">${S.lines.filter(l => l.round === r.n).map(lineHTML).join('')}</ul>`).join('')}
  ${S.lines.length ? `<p class="sum"><span>${t('total')}</span><b>${money(total)}</b></p>` : ''}
  <div class="pair"><button type="button" class="btn line" data-act="call" data-k="call" ${S.call ? 'disabled' : ''}>${S.call ? t('called') : t('call')}</button><button type="button" class="btn line" data-act="bill" data-k="bill">${t('bill')}</button></div>`;
}

// ---- dialogs
function sheetHTML() {
  const m = dish(pick.dish), bad = clash(m);
  return `<div class="sheet ${m.sec}"><button type="button" class="x" data-act="close" aria-label="${t('close')}">×</button><img src="${img(m, pick.corn)}" alt="" width="720" height="720"><div class="body"><h2 id="dt">${lang === 'zh' ? m.zh : `<span lang="es">${m.es}</span>`}</h2><p>${m.d[lang]}</p>
  <p class="has">${m.has.length ? t('contains', { x: list(m.has) }) + (lang === 'zh' ? '。' : '.') : t('noAll')}</p>${bad.length ? `<p class="alert" role="alert">${t('warnAvoid', { x: list(bad) })}</p>` : ''}
  ${m.taco ? `<h3>${t('whichCorn')}</h3>${cornPick('pcorn', pick.corn)}<h3>${t('heat')}</h3><div class="chips" role="group" aria-label="${t('heat')}">${HEAT.map((h, i) => `<button type="button" data-act="pheat" data-v="${i}" data-k="ph${i}" aria-pressed="${pick.heat === i}">${h[lang]}</button>`).join('')}</div>` : ''}
  <h3>${t('who')}</h3><div class="chips" role="group" aria-label="${t('who')}">${Array.from({ length: S.seats }, (_, i) => i + 1).concat(0).map(n => `<button type="button" data-act="pwho" data-v="${n}" data-k="pw${n}" aria-pressed="${pick.who === n}">${seat(n)}</button>`).join('')}</div>
  <label for="note">${t('note')}</label><input id="note" maxlength="80" autocomplete="off" value="${esc(pick.note)}">
  <div class="end"><div class="count" role="group" aria-label="${t('qty')}"><button type="button" data-act="pqty" data-v="-1" data-k="q-" aria-label="${t('less1')}" ${pick.qty < 2 ? 'disabled' : ''}>−</button><output>${pick.qty}</output><button type="button" data-act="pqty" data-v="1" data-k="q+" aria-label="${t('more1')}" ${pick.qty > 8 ? 'disabled' : ''}>+</button></div><button type="button" class="btn big" data-act="put" data-k="put">${t('addTable')} <span class="price">${money(m.p * pick.qty)}</span></button></div></div></div>`;
}
const filterHTML = () => `<div class="body"><h2 id="dt">${t('filterT')}</h2><p>${t('filterP')}</p><div class="chips" role="group" aria-label="${t('filterT')}">${Object.keys(ALLERGENS).map(a => `<button type="button" data-act="avoid" data-v="${a}" data-k="a-${a}" aria-pressed="${S.avoid.includes(a)}">${ALLERGENS[a][lang]}</button>`).join('')}</div><div class="chips"><button type="button" data-act="veg" data-k="veg" aria-pressed="${S.veg}">${t('veg')}</button></div><p class="alert">${t('kitchenWarn')}</p><div class="end"><button type="button" class="btn line" data-act="nofilter">${t('clear')}</button><button type="button" class="btn big" data-act="close">${t('done')}</button></div></div>`;
function billHTML() {
  const b = S.bill || billDraft, parts = b.parts || split(b.mode, b.service), paid = b.paid || [], left = sum(parts.filter((_, i) => !paid.includes(i)));
  if (!left) return `<div class="body thanks"><h2 id="dt">${t('thanks')}</h2><p>${t('thanksP')}</p><button type="button" class="btn big" data-act="clear">${t('fresh')}</button></div>`;
  const lock = !!S.bill;
  return `<div class="body"><button type="button" class="x" data-act="close" aria-label="${t('close')}">×</button><h2 id="dt">${t('billT')}</h2><div class="chips" role="group" aria-label="${t('billT')}">${T.modes[L()].map((x, i) => `<button type="button" data-act="mode" data-v="${i}" data-k="m${i}" aria-pressed="${b.mode === i}" ${lock ? 'disabled' : ''}>${x}</button>`).join('')}</div>
  <button type="button" class="check" data-act="service" data-k="svc" aria-pressed="${b.service}" ${lock ? 'disabled' : ''}><i></i>${t('service')}</button>${b.mode === 2 ? `<p>${t('shareNote')}</p>` : ''}
  <ul class="parts">${parts.map((p, i) => `<li><span>${b.mode === 0 ? t('whole') : b.mode === 1 ? t('person', { n: i + 1 }) : seat(i + 1)}</span>${paid.includes(i) || !p ? `<b>${p ? t('paid') + ' ' : ''}${money(p)}</b>` : `<button type="button" class="btn" data-act="pay" data-v="${i}" data-k="pay${i}">${t('pay', { x: money(p) })}</button>`}</li>`).join('')}</ul>
  <p class="sum"><span>${lock ? t('left', { x: money(left) }) : t('total')}</span><b>${money(sum(parts))}</b></p><p>${t('test')}</p></div>`;
}
let billDraft = { mode: 0, service: false }, mode = null;
const dlg = $('#dialog');
function show(m) { if (!dlg.open) lastFocus = document.activeElement?.dataset?.k; mode = m; drawDialog(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const drawDialog = () => { if (mode) dlg.innerHTML = { sheet: sheetHTML, filter: filterHTML, bill: billHTML }[mode](); };
dlg.addEventListener('close', () => { mode = null; dlg.innerHTML = ''; const e = lastFocus && $$(`[data-k="${lastFocus}"]`).find(x => x.offsetParent); e?.focus({ preventScroll: true }); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('input', e => { if (e.target.id === 'note') pick.note = e.target.value; });

// ---- kitchen
function ticket({ key, table, when, status, avoid, lines, sample }) {
  return `<li class="ticket s${status}"><header><b>${t('tableNo', { n: table })}</b><span>${when}${sample ? ` · ${t('kSample')}` : ''}</span></header>${avoid.length ? `<p class="allergy">${t('kAllergy', { x: list(avoid) })}</p>` : ''}<ul>${lines.map(l => { const m = dish(l.dish), bad = m.has.filter(x => avoid.includes(x)); return `<li><b>${l.qty}</b><div>${name(m)}<p>${opts(l)}</p>${l.note ? `<p class="kn">${esc(l.note)}</p>` : ''}${bad.length ? `<p class="bad">${t('kHas', { x: list(bad) })}</p>` : ''}</div></li>`; }).join('')}</ul>${status < 2 ? `<button type="button" class="btn big" data-act="next" data-v="${key}" data-k="n-${key}">${T.kNext[L()][status]}</button>` : `<p class="served">${t('kDone')}</p>`}</li>`;
}
function kitchenHTML() {
  const mine = S.rounds.map(r => ({ key: 'r' + r.n, table: S.table, when: r.time, status: r.status, avoid: r.avoid, lines: S.lines.filter(l => l.round === r.n) }));
  const all = mine.concat(SAMPLE.map((x, i) => ({ ...x, key: 's' + i, when: t('minAgo', { n: x.ago }), status: S.sample[i], sample: true }))).sort((a, b) => (a.status === 2) - (b.status === 2));
  return `<section class="kitchen"><header><h1>${t('kT')}</h1><p>${t('kLead')}</p></header>${S.call ? `<p class="ring" role="alert"><b>${t('kCall', { n: S.table })}</b><button type="button" class="btn" data-act="gone">${t('kGone')}</button></p>` : ''}
  ${mine.length ? '' : `<p class="none">${t('kNone')}</p>`}<ul class="tickets">${all.map(ticket).join('')}</ul>
  <h2>${t('kSold')}</h2><p>${t('kSoldP')}</p><ul class="stock">${MENU.map(m => { const o = S.out.includes(m.id); return `<li><button type="button" data-act="stock" data-v="${m.id}" data-k="st-${m.id}" aria-pressed="${!o}"><span>${name(m)}</span><b>${o ? t('off') : t('on')}</b></button></li>`; }).join('')}</ul></section>`;
}

// ---- drawing
const isKitchen = () => location.hash === '#kitchen';
const main = $('#main'), aside = $('#table'), bar = $('#bar');
const wide = matchMedia('(min-width:1000px)');
function render() {
  const k = document.activeElement?.dataset?.k, inDlg = dlg.contains(document.activeElement), kit = isKitchen();
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en-GB'; document.title = t('title'); document.body.classList.toggle('is-kitchen', kit);
  $$('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); $('#lang').textContent = t('langBtn'); $('#lang').lang = lang === 'zh' ? 'en' : 'zh-Hans';
  const go = $('#to-kitchen'); go.textContent = t(kit ? 'back' : 'kitchen'); go.href = kit ? '#menu' : '#kitchen';
  main.innerHTML = kit ? kitchenHTML() : menuHTML(); aside.innerHTML = kit ? '' : tableHTML(); aside.setAttribute('aria-label', t('yourTable'));
  const n = sum(S.lines.map(l => l.qty)); bar.hidden = kit;
  bar.innerHTML = kit ? '' : `<span class="mini" aria-hidden="true">${round(true)}</span><span><b>${t('dishes', { n })}</b><small>${money(sum(S.lines.map(l => l.price * l.qty)))}</small></span><button type="button" class="btn" data-act="table" data-k="table">${t('viewTable')}</button>`;
  drawDialog(); fresh_id = 0; if (wide.matches || kit) shut();
  if (k) (inDlg ? $(`[data-k="${k}"]`, dlg) : $$(`[data-k="${k}"]`).find(e => e.offsetParent))?.focus({ preventScroll: true });
  spy();
}
const shut = () => { const was = document.body.classList.contains('table-open'); document.body.classList.remove('table-open'); main.inert = false; $('header.top').inert = false; if (was) $('[data-k="table"]')?.focus({ preventScroll: true }); };
function spy() {
  const at = [...SECTIONS].reverse().find(s => $('#' + s.id)?.getBoundingClientRect().top < innerHeight * .4);
  $$('.jump a').forEach(a => a.dataset.v === at?.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', () => { spy.f ||= requestAnimationFrame(() => { spy.f = 0; spy(); }); }, { passive: true });

const locked = () => S.bill && (say(t('paying')), true);
const flip = (a, v) => a.includes(v) ? a.filter(x => x !== v) : [...a, v];
const ACT = {
  jump(v) { const e = $('#' + v); e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); e.focus({ preventScroll: true }); },
  seats(v) { S.seats += +v; S.lines.forEach(l => { if (l.who > S.seats) l.who = 0; }); if (S.me > S.seats) S.me = 1; save(); },
  corn(v) { S.corn = v; save(); },
  me(v) { S.me = +v; save(); },
  filter() { show('filter'); }, avoid(v) { S.avoid = flip(S.avoid, v); save(); }, veg() { S.veg = !S.veg; save(); }, nofilter() { S.avoid = []; S.veg = false; save(); },
  open(v) { if (locked()) return; const m = dish(v); pick = { dish: v, corn: m.taco ? S.corn : undefined, heat: m.taco ? 1 : undefined, who: m.sec === 'antojitos' ? 0 : S.me, qty: 1, note: '' }; show('sheet'); },
  pcorn(v) { pick.corn = v; render(); }, pheat(v) { pick.heat = +v; render(); }, pwho(v) { pick.who = +v; render(); }, pqty(v) { pick.qty += +v; render(); },
  put() {
    if (S.out.includes(pick.dish)) { dlg.close(); return say(t('sold')); }
    const m = dish(pick.dish), id = fresh_id = S.next++; pick.note = pick.note.trim(); S.lines.push({ ...pick, id, price: m.p, round: 0 }); dlg.close(); save(); say(t('added', { x: name(m) }));
  },
  drop(v) { S.lines = S.lines.filter(l => l.id !== +v); save(); $('[data-k="send"]', aside)?.focus({ preventScroll: true }); },
  send() {
    if (drafts().some(l => S.out.includes(l.dish))) return say(t('soldSend'));
    const n = S.rounds.length + 1, d = new Date(); drafts().forEach(l => l.round = n);
    S.rounds.push({ n, status: 0, avoid: [...S.avoid], time: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') }); save(); say(t('sent'));
  },
  call() { S.call = 1; save(); }, gone() { S.call = 0; save(); },
  bill() { if (drafts().length) return say(t('sendFirst')); if (!S.lines.length) return say(t('nothing')); show('bill'); },
  mode(v) { billDraft.mode = +v; render(); }, service() { billDraft.service = !billDraft.service; render(); },
  pay(v) { if (!S.bill) S.bill = { ...billDraft, parts: split(billDraft.mode, billDraft.service), paid: [] }; if (!S.bill.paid.includes(+v)) S.bill.paid.push(+v); save(); $('.btn', dlg)?.focus(); },
  clear() { const { table, out, sample } = S; S = { ...fresh(), table, out, sample }; billDraft = { mode: 0, service: false }; dlg.close(); shut(); save(); },
  close() { dlg.close(); },
  table() { document.body.classList.add('table-open'); main.inert = true; $('header.top').inert = true; aside.scrollTop = 0; $('.shut').focus(); }, shut() { shut(); },
  next(v) { const i = +v.slice(1); if (v[0] === 's') S.sample[i]++; else S.rounds.find(r => r.n === i).status++; save(); },
  stock(v) { S.out = flip(S.out, v); save(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; if (b.tagName === 'A') e.preventDefault(); ACT[b.dataset.act](b.dataset.v); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.open) shut(); });
$('#lang').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; keep('lang', lang); render(); };
$('#reset').onclick = () => { S = fresh(); billDraft = { mode: 0, service: false }; save(); scrollTo(0, 0); };
// A table's QR code points to #table-12.
const route = () => { const q = location.hash.match(/^#table-(\d{1,3})$/); if (q && !S.lines.length) { S.table = +q[1]; keep('state', S); } };
let was = isKitchen();
addEventListener('hashchange', () => { route(); render(); if (isKitchen() !== was) { was = isKitchen(); scrollTo(0, 0); main.focus({ preventScroll: true }); } });
addEventListener('storage', e => { if (e.key === 'tresmaices.state') { S = { ...fresh(), ...load('state', {}) }; if (mode === 'bill' && !S.lines.length) dlg.close(); render(); } });
wide.addEventListener('change', () => { if (wide.matches) shut(); });
const start = d => { if (d?.S) ({ S, lang } = d); route(); render(); if (location.hash && $(`section${location.hash.replace(/[^#\w]/g, '')}`)) ACT.jump(location.hash.slice(1)); };
if (window.claude?.hot?.snapshot) window.claude.hot.snapshot(() => ({ S, lang }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
