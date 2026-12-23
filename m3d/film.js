/* Same calls as m3d.js, played from recorded films and frames of the same model.
   Used where the browser has no graphics card, because live 3D would stutter there. */
(() => {
'use strict';
const src = document.currentScript.src.replace(/film\.js.*$/, 'film/');
const EX = 25, TN = 48, CH = [['South road', 0], ['Truck yard', .1251], ['Forum', .3742], ['Hub', .4249], ['Research', .5012], ['Administration', .8071], ['Aerial view', .86]].map(([title, t]) => ({ title, t }));
let box, vid, pic, steps = [], cb = {}, mode = '', cur = 0, ang = 0, raf = 0, ex = [], tn = [], walkT = 0, wantPlay = false;
let fr = null;
const frames = () => fr ||= new Promise(ok => { const s = document.createElement('script'); s.src = src + 'frames.js'; s.onload = () => { const mk = l => l.map(u => { const m = new Image(); m.src = u; return m; }); ex = mk(window.RS3D_FRAMES.ex); tn = mk(window.RS3D_FRAMES.tn); ok(); }; s.onerror = ok; document.head.append(s); });
function stage(k) { mode = k; const v = k === 'build' || k === 'walk'; vid.style.display = v ? 'block' : 'none'; pic.style.display = v ? 'none' : 'block'; if (!v) vid.pause(); }
function film(name) { const u = src + name + '.mp4'; if (vid.dataset.u !== name) { vid.dataset.u = name; vid.src = u; } }
function put(m) { if (!m) return; const go = () => { pic.src = m.src; }; m.complete ? go() : m.addEventListener('load', go, { once: true }); }
function lift(t) { cur = t; ang = 0; put(ex[Math.round(t * (EX - 1))]); }
function whenReady(f) { vid.readyState >= 1 ? f() : vid.addEventListener('loadedmetadata', f, { once: true }); }
function tick() {
  raf = requestAnimationFrame(tick); if (vid.paused && !vid.ended) return;
  if (mode === 'build') { let i = -1; steps.forEach((s, k) => { if (vid.currentTime >= s[0] - .02) i = k; }); if (i >= 0 && i !== cb.i) { cb.i = i; cb.onStep?.(i, steps[i][1], steps.length); } }
  if (mode === 'walk' && vid.duration) { walkT = Math.min(1, vid.currentTime / 118); chapter(); cb.onTime?.(walkT); }
}
function chapter() { let i = 0; CH.forEach((c, k) => { if (walkT >= c.t - 1e-3) i = k; }); if (i !== cb.i) { cb.i = i; cb.onChapter?.(i, CH[i].title, CH[i].t); } }
window.RS3D = {
  film: true, chapters: CH, buildSteps: [], walkSeconds: 118,
  async mount(el) {
    box = el; vid = document.createElement('video'); vid.muted = true; vid.playsInline = true; vid.preload = 'auto';
    pic = document.createElement('img'); pic.alt = ''; pic.draggable = false;
    for (const e of [vid, pic]) { e.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#020807'; el.append(e); }
    steps = await (await fetch(src + 'build.json')).json(); film('build'); vid.load();
    vid.addEventListener('ended', () => { if (mode === 'build') { const d = cb.onDone; cb = {}; d?.(); } if (mode === 'walk') { walkT = 1; cb.onTime?.(1); } });
    let x0 = null, a0 = 0;
    pic.style.touchAction = 'pan-y'; pic.style.cursor = 'grab';
    pic.addEventListener('pointerdown', e => { if (mode !== 'lift' || cur < .99) return; x0 = e.clientX; a0 = ang; pic.setPointerCapture(e.pointerId); });
    pic.addEventListener('pointermove', e => { if (x0 === null) return; ang = a0 - Math.round((e.clientX - x0) / 14); put(tn[((ang % TN) + TN) % TN]); });
    ['pointerup', 'pointercancel'].forEach(n => pic.addEventListener(n, () => { x0 = null; }));
    tick(); return window.RS3D;
  },
  playBuild(c = {}) { cb = { ...c, i: -1 }; stage('build'); film('build'); whenReady(() => { vid.currentTime = 0; vid.play().catch(() => {}); }); },
  exitBuild() { if (mode === 'build') { cb = {}; vid.pause(); } },
  explodeAdmin(t = 1, now) {
    if (!ex.length) { stage('lift'); const my = this._a = Math.random(); frames().then(() => { if (this._a === my && mode === 'lift' && ex.length) this.explodeAdmin(t, now); }); return; }
    const from = mode === 'lift' ? cur : 0; stage('lift'); if (now) return lift(t);
    const t0 = performance.now(), my = mode + Math.random(); this._a = my;
    const run = n => { if (this._a !== my || mode !== 'lift') return; const k = Math.min(1, (n - t0) / 1600), e = k * k * (3 - 2 * k); lift(from + (t - from) * e); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
  },
  showAdminFloor(f) { if (!f) return this.explodeAdmin(1, true); this._a = 0; stage('floor'); pic.src = src + 'fl_' + f + '.jpg'; },
  startWalk(c = {}) { cb = { ...cb, ...c, i: -1 }; stage('walk'); film('walk'); wantPlay = true; whenReady(() => { const t = (c.from ?? walkT) * 118; if (Math.abs(vid.currentTime - t) > .3 || vid.ended) vid.currentTime = walkT >= 1 ? 0 : t; if (wantPlay) vid.play().catch(() => {}); }); },
  pauseWalk() { wantPlay = false; if (mode === 'walk') vid.pause(); },
  seekWalk(t) { walkT = t; if (mode !== 'walk') { stage('walk'); } film('walk'); whenReady(() => { vid.currentTime = t * 118; }); chapter(); },
  overview() {}, dispose() { cancelAnimationFrame(raf); vid?.remove(); pic?.remove(); }
};
})();
