/* RE:STRAW interactive presentation. No build step.
   Data: data/config.json, hotspots.json, data/images.json (ids whose render exists in img/).
   3D: m3d/m3d.js sets window.RS3D; every 3D screen works without it (plan reveal, no Administration or walk). */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
let CFG, HS = [], cur = -1, screen = 'intro', token = 0, has3d = null;
const visited = new Set();

/* ---------- 3D: loaded once, one canvas moved between screens by CSS ---------- */
let r3 = null;
/* true when the browser draws 3D on the processor: the recorded films are used instead of live 3D */
function noCard() {
  if (/[?&]film/.test(location.search)) return true;
  try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return true; const e = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return /basic render|swiftshader|llvmpipe|software|softpipe/i.test(n) || matchMedia('(pointer:coarse) and (max-width:820px)').matches; } catch { return true; }
}
function load3d() {
  return r3 ||= (async () => {
    if (!window.RS3D) {
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = noCard() ? 'm3d/film.js' : 'm3d/m3d.js'; s.onload = ok; s.onerror = () => no(new Error('m3d missing')); document.head.append(s); });
      }
    if (!window.RS3D) throw new Error('RS3D missing');
    await RS3D.mount($('#stage3d')); if (RS3D.film) $('#aTip').textContent = 'Drag left or right to turn the building.';
    return RS3D;
  })().then(r => { has3d = true; refresh(); return r; }, e => { console.info('3D view off:', e.message); has3d = false; refresh(); return null; });
}
async function get3d() {   // shows a loading line only if the wait is noticeable
  const t = setTimeout(() => { $('#load3d').hidden = false; }, 250);
  const r = await Promise.race([load3d(), sleep(45000)]); clearTimeout(t); $('#load3d').hidden = true; return r || null;
}
const call = (f, ...a) => { try { return window.RS3D?.[f]?.(...a); } catch (e) { console.info('RS3D.' + f, e); } };

/* ---------- screens ---------- */
function show(name, hash) {
  if (screen === 'walk' && name !== 'walk') stopWalk();
  if (screen === 'build' && name !== 'build') call('exitBuild');
  screen = name;
  if (name !== 'plan' && name !== 'viewer' && name !== 'admin') { zoomAnim?.cancel(); zoomAnim = null; zoomed = null; $('#planWrap').classList.remove('zooming'); }
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + name));
  $('#hdr').hidden = name === 'intro'; document.body.classList.toggle('has-hdr', name !== 'intro');
  $$('.tab').forEach(t => { const on = t.dataset.go === (name === 'viewer' && HS[cur]?.zone === 'campus' ? 'views' : name); t.classList.toggle('on', on); on ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'); if (on) t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  const st = $('#stage3d'); st.classList.toggle('on', ['build', 'admin', 'walk'].includes(name) && has3d !== false); st.classList.toggle('split', name === 'admin' || name === 'walk');
  $('#tip').classList.remove('on');
  if (name === 'plan') fitPlan();
  dispatchEvent(new Event('resize'));
  try { history.replaceState(null, '', '#' + (hash || name)); } catch {}
}

/* ---------- drag and zoom for pictures ---------- */
class PanZoom {
  constructor(box, img, fit) {
    Object.assign(this, { box, img, fit, s: 1, x: 0, y: 0, minS: 1, ptrs: new Map(), touched: false, t0: 0 });
    box.addEventListener('pointerdown', e => { this.touch(); this.ptrs.set(e.pointerId, [e.clientX, e.clientY]); box.setPointerCapture?.(e.pointerId); this.pd = this.dist(); });
    box.addEventListener('pointermove', e => this.move(e));
    ['pointerup', 'pointercancel'].forEach(n => box.addEventListener(n, e => { this.ptrs.delete(e.pointerId); this.pd = 0; }));
    box.addEventListener('wheel', e => { e.preventDefault(); this.touch(); this.zoom(e.clientX, e.clientY, Math.exp(-e.deltaY * .0016)); }, { passive: false });
    box.addEventListener('dblclick', e => this.zoom(e.clientX, e.clientY, this.s < this.minS * 1.6 ? 2 : .01));
    this.ro = new ResizeObserver(() => this.layout()); this.ro.observe(box);
    if (fit === 'cover' && !calm) { const loop = t => { this.drift(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  }
  load(src) { return new Promise(ok => { this.touched = false; this.t0 = performance.now(); this.img.onload = () => { this.layout(); ok(true); }; this.img.onerror = () => ok(false); this.img.src = src; }); }
  dims() { return [this.img.naturalWidth, this.img.naturalHeight, this.box.clientWidth, this.box.clientHeight]; }
  layout() { const [iw, ih, bw, bh] = this.dims(); if (!iw || !bw) return; this.s = this.minS = (this.fit === 'cover' ? Math.max : Math.min)(bw / iw, bh / ih); this.x = (bw - iw * this.s) / 2; this.y = (bh - ih * this.s) / 2; this.apply(); }
  apply() { const [iw, ih, bw, bh] = this.dims(), w = iw * this.s, h = ih * this.s; this.x = w <= bw ? (bw - w) / 2 : Math.min(0, Math.max(bw - w, this.x)); this.y = h <= bh ? (bh - h) / 2 : Math.min(0, Math.max(bh - h, this.y)); this.img.style.transform = `translate(${this.x}px,${this.y}px) scale(${this.s})`; }
  touch() { this.touched = true; if (this.fit === 'cover') $('#vHint').style.opacity = 0; }
  zoom(cx, cy, f) { const b = this.box.getBoundingClientRect(), px = cx - b.left, py = cy - b.top, n = Math.min(this.minS * 5, Math.max(this.minS, this.s * f)), k = n / this.s; this.x = px - (px - this.x) * k; this.y = py - (py - this.y) * k; this.s = n; this.apply(); }
  dist() { const p = [...this.ptrs.values()]; return p.length === 2 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0; }
  move(e) { const o = this.ptrs.get(e.pointerId); if (!o) return; this.ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (this.ptrs.size === 2) { const d = this.dist(); if (this.pd) this.zoom(e.clientX, e.clientY, d / this.pd); this.pd = d; } else { this.x += e.clientX - o[0]; this.y += e.clientY - o[1]; this.apply(); } }
  drift(t) { if (this.touched || !this.img.naturalWidth || screen !== 'viewer') return; const a = (t - this.t0) / 1000, [iw, ih, bw, bh] = this.dims(); this.s = this.minS * (1.04 + .05 * (.5 - .5 * Math.cos(a * .22))); this.x = bw / 2 - (.5 + .1 * Math.sin(a * .12)) * iw * this.s; this.y = bh / 2 - .5 * ih * this.s; this.apply(); }
}

/* ---------- build sequence ---------- */
async function runBuild() {
  const my = ++token; show('build'); $('#buildCaption').textContent = ''; $('#buildPlan').hidden = true;
  const r = await get3d(); if (my !== token) return;
  if (r) { show('build'); r.playBuild({ onStep: (i, label) => { if (my === token) $('#buildCaption').textContent = label || ''; }, onDone: () => { if (my === token) endBuild(1200); } }); return; }
  // no 3D: the real master plan opens from the forum outwards
  $('#stage3d').classList.remove('on'); $('#buildPlan').hidden = false; $('#buildCaption').textContent = 'The campus grows out from the forum';
  const im = $('#buildImg'); try { await im.decode(); } catch {}
  await im.animate([{ clipPath: 'circle(0% at 45% 40%)' }, { clipPath: 'circle(85% at 45% 40%)' }], { duration: calm ? 1 : 5200, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' }).finished;
  if (my === token) endBuild(500);
}
async function endBuild(wait) { const my = token; await sleep(wait); if (my === token) finishBuild(); }
function finishBuild() { token++; goPlan(); if (!store.get('rs_guide')) { $('#guide').hidden = false; $('#guideOk').focus(); } }
function closeGuide() { $('#guide').hidden = true; store.set('rs_guide', '1'); document.activeElement?.blur(); }

/* ---------- master plan ---------- */
function fitPlan() {
  const im = $('#planImg'), f = $('#planFrame'), w = $('#planWrap'); if (!im.naturalWidth || !f.clientWidth) return;
  const narrow = innerWidth <= 820, pad = narrow ? 0 : 28, a = (f.clientWidth - pad) / im.naturalWidth, b = (f.clientHeight - pad) / im.naturalHeight, r = narrow ? Math.max(a, b) : Math.min(a, b);
  w.style.width = im.naturalWidth * r + 'px'; w.style.height = im.naturalHeight * r + 'px';
}
function refresh() {   // called when 3D availability is known
  if (!CFG) return;
  $$('[data-go=walk]').forEach(b => b.hidden = has3d === false);
  const adm = has3d !== false || CFG.admin.floors.some(f => f.plan);
  $('[data-go=admin]').hidden = !adm; $('#legModel').hidden = !adm;
  const at = HS[cur]?.id; HS = ALL.filter(h => h.special ? adm : READY.has(h.id)); cur = HS.findIndex(h => h.id === at); buildPins();
}
let ALL = [], READY = new Set();
function buildPins() {
  const box = $('#pins'), tip = $('#tip'); box.replaceChildren();
  HS.forEach((h, i) => {
    if (h.pin === false) return;   // views without a point on the plan: reached from thumbnails, arrows and the Views button
    const b = document.createElement('button'); b.className = 'pin ' + h.kind + (visited.has(h.id) ? ' visited' : ''); b.textContent = i + 1; b.dataset.id = h.id;
    b.style.cssText = `left:${h.x * 100}%;top:${h.y * 100}%;animation-delay:${i * 45}ms`; b.setAttribute('aria-label', h.title);
    b.onclick = () => flyOpen(i);
    const on = () => { tip.replaceChildren(); if (h.image) { const m = new Image(); m.src = h.image; m.alt = ''; tip.append(m); } const t = document.createElement('b'); t.textContent = h.title; tip.append(t);
      const r = b.getBoundingClientRect(), hh = h.image ? 166 : 40, up = r.top - hh - 10 > 70; tip.style.transform = `translate(${Math.min(innerWidth - 230, Math.max(8, r.left + r.width / 2 - 110))}px,${up ? r.top - hh - 10 : r.bottom + 10}px)`; tip.classList.add('on'); };
    const off = () => tip.classList.remove('on');
    if (matchMedia('(hover:hover)').matches) { b.onmouseenter = on; b.onmouseleave = off; }
    b.onfocus = () => b.matches(':focus-visible') && on(); b.onblur = off; box.append(b);
  });
}
/* ---------- the camera goes there: the plan zooms into the chosen place ---------- */
let zoomed = null, zoomAnim = null, flying = false;
function zoomTo(x, y, scale) {
  const f = $('#planFrame').getBoundingClientRect(), w = $('#planWrap').getBoundingClientRect();
  return `translate(${f.left + f.width / 2 - (w.left + x * w.width)}px,${f.top + f.height / 2 - (w.top + y * w.height)}px) scale(${scale})`;
}
async function zoomIn(h) {
  const el = $('#planWrap'); zoomAnim?.cancel(); $('#tip').classList.remove('on');
  el.classList.add('zooming'); el.style.transformOrigin = `${h.x * 100}% ${h.y * 100}%`; const to = zoomTo(h.x, h.y, 4.2); zoomed = { h, to };
  zoomAnim = el.animate([{ transform: 'none' }, { transform: to }], { duration: calm ? 1 : 1100, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' });
  await zoomAnim.finished.catch(() => {});
}
function zoomOut() {
  const el = $('#planWrap'); zoomAnim?.cancel(); zoomAnim = null; if (!zoomed) return;
  const { to } = zoomed; zoomed = null; el.classList.remove('zooming');
  el.animate([{ transform: to }, { transform: 'none' }], { duration: calm ? 1 : 900, easing: 'cubic-bezier(.45,0,.2,1)' });
}
async function flyOpen(i) {
  const h = HS[i]; if (!h || flying || screen !== 'plan') return open(i);
  flying = true; const my = ++token;
  const ready = h.special ? loadAdm() : h.image ? new Promise(ok => { const m = new Image(); m.onload = m.onerror = ok; m.src = h.image; }) : null;
  await zoomIn(h); await ready; flying = false; if (my !== token) return;
  await open(i);
  if (!h.special) $('#vPan').animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: calm ? 1 : 900, easing: 'cubic-bezier(.2,.7,.3,1)' });
}
async function goPlan() {
  const my = ++token, from = screen; cur = -1; flying = false;
  if (from === 'admin' && window.ADM3D && !plan && !calm) { await ADM3D.leave(); if (my !== token) return; }
  show('plan'); zoomOut();
}

/* ---------- viewer ---------- */
let pz = null;
function open(i) {
  const h = HS[i]; if (!h) return; cur = i; visited.add(h.id); $(`.pin[data-id=${h.id}]`)?.classList.add('visited');
  if (h.special) return openAdmin();
  show('viewer', h.id.toLowerCase());
  $('#vZone').textContent = CFG.zones[h.zone] || ''; $('#vTitle').textContent = h.title; $('#vText').textContent = h.text; $('#vNum').textContent = `${i + 1} of ${HS.length}`;
  const th = $('#vThumbs'); th.replaceChildren(); const same = HS.filter(x => x.zone === h.zone && x.image);
  if (same.length > 1) same.forEach(x => { const b = document.createElement('button'), m = new Image(); m.src = x.image; m.alt = ''; b.append(m); b.title = x.title; b.setAttribute('aria-label', x.title); b.classList.toggle('on', x === h); b.onclick = () => open(HS.indexOf(x)); th.append(b); });
  pz ||= new PanZoom($('#vPan'), $('#vImg'), 'cover'); $('#vImg').alt = h.title; $('#vHint').style.opacity = 1; pz.load(h.image);
  [1, HS.length - 1].forEach(d => { const n = HS[(i + d) % HS.length]; if (n?.image) new Image().src = n.image; });
}
const step = d => cur >= 0 && open((cur + d + HS.length) % HS.length);

/* ---------- administration ---------- */
let floor = null, plan = false, az = null;
const script = src => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => { e.remove(); no(); }; document.body.append(e); });
let adm3 = null;   // the Administration's own 3D: the submitted plans, floor by floor
const loadAdm = () => adm3 ||= script('m3d/adm3d.data.js').then(() => script('m3d/adm3d.js')).then(() => ADM3D.mount($('#a3d'))).catch(() => { adm3 = null; return false; });
async function openAdmin() {
  // from the master plan the camera flies over to the building first
  if (screen === 'plan' && !zoomed) { const h = ALL.find(x => x.special), my0 = ++token; loadAdm(); await zoomIn(h); if (my0 !== token) return; }
  cur = HS.findIndex(h => h.special); const my = ++token; show('admin'); plan = false; $('#aT').value = 100; setFloor(null);
  $('#aMsg').textContent = 'Loading the floors…';
  const ok = await loadAdm(); if (my !== token) return;
  if (!ok) { const f = CFG.admin.floors.find(f => f.plan); plan = true; return f ? setFloor(f.id) : goPlan(); }
  if (calm) ADM3D.show(null, false); else ADM3D.arrive(); setFloor(null);
}
function setFloor(id) {
  floor = id; const list = CFG.admin.floors, n = list.findIndex(x => x.id === id), f = list[n];
  if (!$('#aBtns').childElementCount) [{ id: null, label: 'All floors in 3D' }, ...list.map(x => ({ id: x.id, label: x.label + ' floor' }))].forEach(o => { const b = document.createElement('button'); b.textContent = o.label; b.dataset.id = o.id || ''; b.onclick = () => { plan = false; setFloor(o.id); window.ADM3D?.show(o.id ? list.findIndex(x => x.id === o.id) : null); }; $('#aBtns').append(b); });
  $$('#aBtns button').forEach(b => { const on = b.dataset.id === (id || ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if (!f) plan = false;
  $('#aMsg').textContent = f ? `${f.label} floor, ${plan ? 'drawn plan' : 'cut open in 3D'}.` : 'Three floors, lifted apart. Pick one to step inside.';
  $('#aRange').hidden = !!f; $('#aTip').hidden = false; $('#aTip').textContent = 'Drag to turn, scroll or pinch to zoom.';
  $('#aView').hidden = !f?.plan; $('#aView').textContent = plan ? 'Show it in 3D' : 'Show the drawn plan';
  $('#aPlan').hidden = !plan; if (plan) { az ||= new PanZoom($('#aPlan'), $('#aPlanImg'), 'contain'); $('#aPlanImg').alt = `${f.label} floor plan`; az.load(f.plan); }
}
/* ---------- walkthrough ---------- */
let playing = false, scrub = false, CH = [];
async function openWalk() { const my = ++token; cur = -1; show('walk'); const r = await get3d(); if (my !== token) return; if (!r) return goPlan(); show('walk'); drawChapters(RS3D.chapters); playWalk(); }
function drawChapters(list) { CH = list; const ol = $('#chapters'); ol.replaceChildren(); CH.forEach((c, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.textContent = c.title; b.onclick = () => { seek(c.t); setChapter(i); playWalk(); }; li.append(b); ol.append(li); }); }
function setChapter(i) { $$('#chapters li').forEach((l, k) => l.classList.toggle('on', k === i)); $('#wCap').textContent = CH[i]?.title || ''; }
function playWalk() {
  if (+$('#wT').value >= 999) seek(0);
  playing = true; $('#wPlay').textContent = 'Pause';
  call('startWalk', { onChapter: i => screen === 'walk' && setChapter(i), onTime: t => { if (!scrub) $('#wT').value = t * 1000; if (t >= 1 && playing) { playing = false; $('#wPlay').textContent = 'Play again'; } } });
}
function stopWalk() { playing = false; $('#wPlay').textContent = 'Play'; call('pauseWalk'); }
function seek(t) { $('#wT').value = t * 1000; call('seekWalk', t); }

/* ---------- algorithm (own page, loaded when first opened) ---------- */
function openAlgo() { token++; cur = -1; const f = $('#algoFrame'); if (!f.getAttribute('src')) f.src = 'algo/index.html'; show('algo'); }

/* ---------- wiring ---------- */
const go = { plan: goPlan, build: runBuild, admin: openAdmin, walk: openWalk, algo: openAlgo, views: () => open(HS.findIndex(h => h.zone === 'campus')) };
function route(q) { const m = q.slice(1).toLowerCase(); if (go[m]) { go[m](); return true; } const i = HS.findIndex(h => h.id.toLowerCase() === m); if (i >= 0) { open(i); return true; } return false; }
function bind() {
  $('#btnPlay').onclick = runBuild; $('#btnStraight').onclick = finishBuild; $('#btnSkip').onclick = finishBuild;
  $('#btnHome').onclick = $('#vBack').onclick = $('#aBack').onclick = goPlan;
  $('#vPrev').onclick = () => step(-1); $('#vNext').onclick = () => step(1);
  $('#btnHelp').onclick = () => { $('#guide').hidden = false; $('#guideOk').focus(); }; $('#guideOk').onclick = closeGuide;
  $$('.tab').forEach(t => t.onclick = () => go[t.dataset.go]());
  $('#aT').oninput = e => window.ADM3D?.lift(e.target.value / 100); $('#aView').onclick = () => { plan = !plan; setFloor(floor); };
  $('#wPlay').onclick = () => playing ? stopWalk() : playWalk();
  $('#wT').onpointerdown = () => { scrub = true; }; $('#wT').onchange = () => { scrub = false; }; $('#wT').oninput = e => call('seekWalk', e.target.value / 1000);
  $('#planImg').onload = fitPlan; addEventListener('resize', fitPlan); addEventListener('hashchange', () => route(location.hash));
  addEventListener('message', e => { if (e.source === $('#algoFrame').contentWindow && e.data === 'rs-esc') { goPlan(); focus(); } });
  addEventListener('keydown', e => {
    if (!$('#guide').hidden) { if (e.key === 'Escape') closeGuide(); else if (e.key === 'Tab') { e.preventDefault(); $('#guideOk').focus(); } return; }
    if (e.target.matches('input') || e.ctrlKey || e.metaKey || e.altKey) return;
    const btn = e.target.matches('button');
    if (e.key === 'Escape') { if (screen === 'build') finishBuild(); else if (screen === 'admin' && floor) { plan = false; setFloor(null); window.ADM3D?.show(null); } else if (screen !== 'intro') goPlan(); }
    else if (screen === 'intro' && e.key === 'Enter' && !btn) runBuild();
    else if (['viewer', 'admin'].includes(screen) && cur >= 0 && e.key === 'ArrowRight') step(1);
    else if (['viewer', 'admin'].includes(screen) && cur >= 0 && e.key === 'ArrowLeft') step(-1);
    else if (screen === 'walk' && e.key === ' ' && !btn) { e.preventDefault(); $('#wPlay').click(); }
  });
}
async function init() {
  bind();
  const j = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
  let ready; [CFG, ALL, ready] = await Promise.all([j('data/config.json'), j('hotspots.json'), j('data/images.json')]); READY = new Set(ready);
  $('#planImg').src = $('#buildImg').src = CFG.masterPlan;
  refresh();
  if (!route(location.hash)) load3d();   // start loading the model while the intro is on screen
}
init().catch(e => { console.error(e); $('.tag').textContent = 'The page data could not be loaded. Reload to try again.'; });
})();
