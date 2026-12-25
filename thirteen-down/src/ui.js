// Words, numbers and the dial. Everything drawn over the fall.
import { LORE, RIVAL, MAX_OATHS, CALLS, FOUND } from './lore.js';
import { RANKS, TOP, HASTE, toDial, xpFor, clamp, smooth, HASTE_RANK, REWIND_RANK } from './time.js';
import { FAVOUR } from './game.js';

const $ = s => document.querySelector(s);
// a ruler's name in the middle of a sentence
export const mid = i => LORE[i].short.replace(/^The /, 'the ').replace(/^Your /, 'your ');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const pace = t => t <= 0 ? 'a full stop' : t >= .1 ? t.toFixed(2) + 'x' : t.toFixed(3).replace(/0$/, '') + 'x';
export const span = s => { s = Math.round(s); const m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : m ? `${m} min ${s % 60} s` : `${s} s`; };
const lum = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
const dark = c => lum(c) < 125;
let _tagV = null;
const SOUND = { on: '<svg viewBox="0 0 24 24"><path d="M4 9.5h4l5-4.5v14l-5-4.5H4zM16.5 8.5q3.5 3.5 0 7M19 6q6 6 0 12"/></svg>', off: '<svg viewBox="0 0 24 24"><path d="M4 9.5h4l5-4.5v14l-5-4.5H4zM17 9.5l5 5M22 9.5l-5 5"/></svg>' };

export class UI {
  constructor() { this.el = { where: $('#where'), clock: $('#clock'), dial: $('#dial'), rank: $('#rank'), oaths: $('#oaths'), tag: $('#tag'), card: $('#card'), line: $('#line'), toast: $('#toast'), screen: $('#screen'), stick: $('#stick') }; this.cx = this.el.dial.getContext('2d'); this.queue = []; this.toastT = 0; this.lineT = 0; this.cardT = 0; this.w = 100; this.shown = {}; this.fit(); addEventListener('resize', () => this.fit()); }
  fit() { const d = this.el.dial, k = Math.min(3, devicePixelRatio || 1), r = d.getBoundingClientRect(); this.dw = d.clientWidth || r.width || 118; this.dh = d.clientHeight || 400; d.width = this.dw * k; d.height = this.dh * k; this.dk = k; }
  set(el, v) { if (el.textContent !== v) el.textContent = v; }
  sound(on) { const b = $('#b-sound'); b.innerHTML = on ? SOUND.on : SOUND.off; b.setAttribute('aria-pressed', on); }
  screen(html, act) { const s = this.el.screen; s.innerHTML = html; s.scrollTop = 0; this.act = act; s.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act(b.dataset.a, b.dataset.v)); (s.querySelector('[data-focus]') || s.querySelector('button'))?.focus({ preventScroll: true }); }
  clear() { this.el.screen.innerHTML = ''; document.activeElement?.blur?.(); }
  // ---- messages ----
  say(t, secs = 4.5) { this.set(this.el.line, t); this.el.line.classList.add('on'); this.lineT = secs; if (this.cardT > .1) this.cardT = .1; }
  toast(a, b = '', secs = 3) { this.queue.push([a, b, secs]); }
  title(i, brief, mix = -1, note = '') { const l = LORE[i]; this.set(this.el.card.children[0], l.name); this.set(this.el.card.children[1], note || (brief ? '' : mix >= 0 ? `${LORE[mix].name} has fallen into it. ${l.law}` : l.law)); this.el.card.classList.add('on'); this.cardB = brief; this.cardT = brief ? 1.5 : 5.5; this.set(this.el.where.children[0], l.name); this.set(this.el.where.children[1], note.startsWith('Through') ? note : `World ${i + 1} of 13`); }
  streak(n, need = 4) { const e = document.querySelector('#streak'); e.innerHTML = Array.from({ length: need }, (_, k) => `<i class="${k < n ? 'y' : ''}"></i>`).join(''); e.classList.toggle('on', n > 0); }
  oaths(list, call) { const E = this.el.oaths; E.innerHTML = list.map((i, k) => `<button data-i="${i}" style="--c:${LORE[i].accent}"><kbd>${k + 1}</kbd>${esc(LORE[i].short)}</button>`).join(''); if (call) E.querySelectorAll('button').forEach(b => b.onclick = () => { b.blur(); call(+b.dataset.i); }); }
  hush() { this.queue = []; this.toastT = 0; this.lineT = 0; this.cardT = 0; for (const k of ['toast', 'line', 'card']) this.el[k].classList.remove('on'); }
  // ---- every frame ----
  frame(g, cam, dt, opt) {
    this.touch = opt.touch;
    const c = g.clock, E = this.el; if (this.lineT > 0 && (this.lineT -= dt) <= 0) E.line.classList.remove('on'); { const f = g.focus; if (this.cardT > .3 && !this.cardB && f && !g.audience && f.mark.y - g.pos.y > -115) this.cardT = .25; }      // make way for people
    if (this.cardT > 0 && (this.cardT -= dt) <= 0) E.card.classList.remove('on');
    if (this.toastT > 0) { if ((this.toastT -= dt) <= 0) E.toast.classList.remove('on'); } else if (this.queue.length && this.toastT <= 0 && (this.gapT = (this.gapT ?? 0) - dt) <= 0) { const [a, b, s] = this.queue.shift(); if (a) E.toast.classList.toggle('small', !b); if (a) E.toast.innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span>`; if (a) E.toast.classList.add('on'); this.toastT = s; this.gapT = .4; }
    if (g.endless && !g.stash) this.set(E.where.children[1], `Depth ${g.depth}. The Hour may take ${g.lives === 1 ? 'one more' : g.lives + ' more'}`); const left = g.short ? (13 - g.i) * g.w.dur - g.T : g.left; this.set(E.clock.children[0], left.toFixed(left < 10 && g.tempo < .3 ? 3 : 2)); this.set(E.clock.children[1], g.ground && g.kind !== 'first' ? `${Math.max(0, g.left * g.w.V).toFixed(0)} metres up` : g.tempo <= .0005 ? 'time has stopped' : g.stash ? 'seconds until it throws you back' : g.short ? 'seconds to the ground' : 'seconds of this world left');
    const w = clamp(g.p > 0 ? 100 + 50 * smooth(0, .75, g.p) : 100 + g.p * 300, 50, 150); this.w += (w - this.w) * (1 - Math.exp(-dt * 7)); document.documentElement.style.setProperty('--w', this.w.toFixed(1));
    const r = c.rank, a = xpFor(r), b = r < TOP ? xpFor(r + 1) : a; this.set(E.rank.children[0], g.kind === 'first' ? 'No hold on time' : `Rank ${r}`); this.set(E.rank.children[2], g.kind === 'first' ? '' : r < TOP ? `Slowest: ${pace(RANKS[r])}. Next: ${pace(RANKS[r + 1])}` : 'You can stop time'); E.rank.children[1].firstChild.style.transform = `scaleX(${r < TOP ? clamp((c.xp - a) / (b - a), 0, 1) : 1})`;
    for (const b of E.oaths.children) b.classList.toggle('used', !g.canCall(+b.dataset.i));
    if (g.kind === 'fall' && !g.endless && !g.stash && g.w.sovT) { const need = FAVOUR + (g.save.spurned.includes(g.i) ? 2 : 0) - g.favour, sworn = g.save.oaths.includes(g.i), l = mid(g.i); this.set(E.where.children[1], `World ${g.i + 1} of 13. ${sworn ? `Sworn to ${l}` : g.askedT ? '' : need > 0 ? `${g.favour} of ${g.favour + need} met` : 'You’ve been noticed'}`); }
    this.dial(g, opt); this.tag(g, cam, dt);
  }
  tag(g, cam, dt) {
    const E = this.el.tag, f = g.audience || g.calling || g.rewind > 0 ? null : g.focus; let on = 0; if (f && f.mark && !(this.cardT > .3 && (innerWidth < 760 || this.cardB))) { const dy = f.mark.y - g.pos.y; if (dy > -190 && dy < 20) { const m = f.kind === 'gate' ? f.at : f.mark; _tagV ||= cam.position.clone(); const q = _tagV.set(m.x, m.y, m.z).project(cam); if (q.z < 1) { on = smooth(-190, -130, dy); const x = clamp((q.x * .5 + .5) * innerWidth, 130, innerWidth - 240), y = clamp((-q.y * .5 + .5) * innerHeight + 34 + Math.min(150, 900 / Math.max(6, g.pos.y - m.y + 12)), innerWidth < 760 && this.toastT > 0 ? innerHeight * .45 : 110, innerWidth < 760 ? innerHeight * .5 : innerHeight - 190); this.tx = this.tag0 === f ? this.tx + (x - this.tx) * (1 - Math.exp(-dt * 14)) : x; this.ty = this.tag0 === f ? this.ty + (y - this.ty) * (1 - Math.exp(-dt * 14)) : y; this.tag0 = f; E.style.transform = `translate(${this.tx.toFixed(1)}px,${this.ty.toFixed(1)}px)`; } }
      this.set(E.children[0], f.kind === 'spell' ? f.spelled : f.name); this.set(E.children[1], this.advice(g, f)); E.classList.toggle('in', !!f.held || !!f.ready); }
    this.ta = (this.ta || 0) + (on - (this.ta || 0)) * (1 - Math.exp(-dt * 9)); E.style.opacity = this.ta.toFixed(2);
  }
  advice(g, f) {
    const floor = g.clock.floor, d = f.near(g); if (f.hw > 1) return f.hint();
    if (f.kind === 'duet' && g.rank < REWIND_RANK) return 'Needs two of you. Come back when you can rewind';
    if (f.kind === 'duet' && !f.both) return f.ready ? (this.touch ? 'Now tap Rewind' : 'Now press R to rewind') : f.hint(); if (f.p > floor + f.hw) return `Lives at ${pace(f.tempo)}. You can’t go that slow yet`; if (f.p < -.02 && !g.clock.canHaste) return `Lives at ${f.tempo}x. You can’t go that fast yet`;
    if (g.p < f.p - f.hw && !(f.kind === 'pollen' && g.p < 0)) return g.p < 0 ? (this.touch ? 'Too fast. Bring the dial down' : 'Too fast. Let go of F') : 'Slow down'; if (g.p > f.p + f.hw) return f.p + f.hw < 0 ? (this.touch ? 'Too slow. Push the dial up' : 'Too slow. Hold F to hurry') : 'Too slow. Ease off'; if (!f.held && f.kind !== 'gate' && f.kind !== 'wind' && f.kind !== 'pluck' && d > f.rad) return 'Closer'; return f.held && f.kind === 'meet' ? 'Stay with it' : f.hint();
  }
  // The dial: ordinary time at the top, stillness at the bottom, and whoever is near marked on it.
  dial(g, opt) {
    const x = this.cx, k = this.dk, W = this.dw, H = this.dh, c = g.clock, X = W - 30, top = 12, Hh = H - 24; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); const Y = p => top + (p - HASTE) / (1 - HASTE) * Hh; const f = g.audience ? null : g.focus, acc = LORE[g.i].accent, pale = dark(acc) ? '#fff' : acc;
    x.fillStyle = '#0b142078'; x.beginPath(); x.roundRect(X - 9, top - 8, 30, Hh + 16, 15); x.fill();
    const lo = c.canHaste ? HASTE : 0, hi = c.floor; x.fillStyle = '#ffffff2e'; x.fillRect(X, Y(lo), 12, Y(hi) - Y(lo));                    // where you may go
    const br = clamp(c.breath / c.cap, 0, 1); const y0 = Y(1), hB = Hh - (Y(0) - top); x.fillStyle = c.winded ? '#ff5a4a' : br < .25 ? '#ff9a5a' : '#ffffff'; x.globalAlpha = .9; x.fillRect(X + 15, y0 - hB * br, 3, hB * br); x.globalAlpha = 1;   // breath
    x.font = '600 14px "Instrument Sans",system-ui,sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle'; for (const [t, s] of [[2, '2x'], [1, '1x'], [.5, '0.5x'], [.25, '0.25x'], [.1, '0.1x'], [0, 'stop']]) { const p = toDial(t), y = Y(p), ok = p <= hi + .001 && p >= lo - .001; x.globalAlpha = ok ? 1 : .62; x.fillStyle = opt.pale ? '#101824' : '#fff'; x.shadowColor = opt.pale ? '#fffc' : '#0b1420d0'; x.shadowBlur = 6; x.fillText(s, X - 30, y); x.shadowBlur = 0; x.fillStyle = '#fff'; x.fillRect(X, y - .75, 12, 1.5); } x.globalAlpha = 1;
    if (f && f.hw < 1 && f.dy > -230) { const a = Y(clamp(f.p - f.hw, HASTE, 1)), b = Y(clamp(f.p + f.hw, HASTE, 1)), inn = f.inBand(g.p); x.fillStyle = pale; x.globalAlpha = inn ? 1 : .62; x.beginPath(); x.roundRect(X - 5, a, 22, b - a, 5); x.fill(); x.globalAlpha = 1; if (f.p > hi + f.hw) { x.strokeStyle = '#0b1420'; x.lineWidth = 2; x.beginPath(); for (let q = a - 10; q < b; q += 7) { x.moveTo(X - 5, Math.max(a, q + 14)); x.lineTo(X + 17, Math.max(a, q)); } x.stroke(); } }
    if (opt.depth < 1 && !opt.touch) { const y = Y(hi * opt.depth); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X - 11, y - 5); x.lineTo(X - 3, y); x.lineTo(X - 11, y + 5); x.fill(); }
    const y = Y(g.p); x.fillStyle = opt.pale ? '#101824' : '#fff'; x.shadowColor = opt.pale ? '#fff0' : '#000b'; x.shadowBlur = 8; x.beginPath(); x.moveTo(X + 20, y - 2.5); x.lineTo(X - 14, y - 2.5); x.lineTo(X - 24, y); x.lineTo(X - 14, y + 2.5); x.lineTo(X + 20, y + 2.5); x.fill(); x.shadowBlur = 0;
    if (opt.touch) { x.beginPath(); x.arc(X + 6, y, 13, 0, 7); x.fillStyle = '#fff'; x.fill(); }
  }
  // ---- screens ----
  home(s, touch) {
    const fresh = s.first, r = LORE[s.reached]; const st = s.landings ? `Landed ${s.landings === 1 ? 'once' : s.landings + ' times'}. ` : ''; const seen = Object.values(s.met).reduce((n, m) => n + m.filter(Boolean).length, 0);
    return `<section class="home"><span></span><div><h1>Thirteen Down</h1><p>${fresh ? 'Thirteen worlds, one below the other.' : `${st}${seen} of 117 met. ${this.goal(s)}`}</p><div class="row"><button class="go" data-a="fall" data-focus>${fresh ? 'Fall' : s.reached ? 'Fall from the top' : 'Fall'}</button>${!fresh && s.reached ? `<button class="alt" data-a="resume" data-v="${s.reached}">Continue at ${esc(r.name)}</button>` : ''}${fresh ? '<button class="alt" data-a="skip">Skip the intro</button>' : '<button class="alt" data-a="well">Choose a world</button>'}${s.landings ? '<button class="alt" data-a="strange">Other ways down</button>' : ''}<button class="alt" data-a="help">How to play</button></div></div></section>`;
  }
  found(s) { const h = { ...s.seen, met: Object.values(s.met).some(m => m.some(Boolean)), court: s.seen.court || s.oaths.length, land: s.landings, strange: s.landings }; return FOUND.filter(f => h[f[0]]).map(f => f[0]); }
  journal(s) { const h = this.found(s); return `<section class="sheet"><div><h2>Journal</h2><dl>${FOUND.map(([k, a, b, c]) => h.includes(k) ? `<div><dt>${a}</dt><dd>${b}</dd></div>` : `<div class="no"><dd>${c}</dd></div>`).join('')}</dl><div class="row"><button class="go" data-a="back" data-focus>Back</button></div></div></section>`; }
  goal(s) { const r = this.rankAt(s.xp); return r >= TOP ? 'Rank 13. You can stop.' : `Rank ${r} of 13. At 13, you can stop.`; }
  help(touch, s, paused, g) {
    const K = touch ? [['Drag anywhere', 'steer'], ['Drag the dial', 'slow down, let go to fall'], ...(s.xp >= xpFor(REWIND_RANK) ? [['Rewind', 'go back a few seconds']] : []), ...(s.oaths.length ? [['Tap a ruler’s name', 'once in each world']] : [])] : [['Mouse or WASD', 'steer'], ['Hold click or Space', 'slow down, let go to fall'], ['Hold Shift', 'as slow as you can go'], ...(s.opts?.steady ? [] : [['Mouse wheel', 'how far down a hold goes']]), ['R or right click', `go back a few seconds (rank ${REWIND_RANK})`], ['F', `fall faster (rank ${HASTE_RANK})`], ['1, 2, 3', 'call a ruler you serve, once in each world'], ['Esc', 'pause']];
    return `<section class="sheet"><div><h2>${paused ? 'Paused' : 'How to play'}</h2><p><b>${this.goal(s)}</b></p>${g && g.kind === 'fall' ? `<p>${esc(LORE[g.i].name)}: ${esc(LORE[g.i].law)}</p>` : ''}<div class="row"><button class="go" data-a="${paused ? 'resume-now' : 'home'}" data-focus>${paused ? 'Keep falling' : 'Got it'}</button><button class="alt" data-a="journal">Journal, ${this.found(s).length} of ${FOUND.length} found</button>${paused ? '<button class="alt" data-a="quit">Leave this fall</button>' : ''}</div><div class="keys">${K.map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('')}</div><p>Meet people inside their ring, at their speed. Slowing costs breath, the white bar by the dial.</p>
    <div class="opts">${[['steady', 'Steady dial', 'Holding finds their speed for you'], ['calm', 'Calm camera', 'No shake, blur or turning']].map(([k, a, b]) => `<label><input type="checkbox" id="o-${k}" ${s.opts?.[k] ? 'checked' : ''}><span>${a}<small>${b}</small></span></label>`).join('')}</div>
    </div></section>`;
  }
  strange(s) {
    const D = [['blink', 'Thirty seconds', 'All thirteen worlds, with the dial this time.'], ['collide', 'Collision', 'Each world has another in it.'], ['endless', 'Bottomless', `Each world is faster than the last. The Hour gets three tries.${s.best ? ` Furthest: ${s.best.worlds} worlds.` : ''}`]];
    return `<section class="sheet"><div><h2>Other ways down</h2><div class="stack">${D.map(([a, b, c], i) => `<button class="alt" data-a="${a}" ${i ? '' : 'data-focus'}><b>${b}</b><span>${c}</span></button>`).join('')}</div><div class="row"><button class="alt" data-a="home">Back</button></div></div></section>`;
  }
  taken(st, g, s) { return `<section class="end hard"><div><h2>The Hour got you.</h2><p>${g.record ? 'Further than last time.' : `Furthest: ${s.best.worlds} worlds.`}</p><div class="sum"><div><b>${st.worlds}</b><span>worlds</span></div><div><b>${st.met}</b><span>met</span></div><div><b>${span(st.real)}</b><span>played</span></div><div><b>${st.calls}</b><span>favours</span></div></div><div class="row"><button class="go" data-a="endless" data-focus>Fall again</button><button class="alt" data-a="home">Quit</button></div></div></section>`; }
  well(s) {
    return `<section class="well"><h2>Choose a world</h2><ol>${LORE.map((l, i) => { const m = s.met[i] || []; const dots = `<em aria-label="${m.filter(Boolean).length} of 9 met">${l.folk.map((_, k) => `<i class="${m[k] ? 'y' : ''}"></i>`).join('')}</em>`; const oath = s.oaths.includes(i) ? `Sworn to ${mid(i)}` : s.spurned.includes(i) ? `${l.short} remember${i === 9 ? '' : 's'}` : m.length ? l.sov : ''; const c1 = i === 9 ? '#a91815' : l.sky[3], c2 = i === 8 ? '#a8bad0' : i === 9 ? '#e0462c' : l.sky[2]; const cls = i === 0 || i === 8 ? ' class="lit"' : lum(c1) > 135 || lum(c2) > 160 ? ' class="scrim"' : ''; return i <= s.reached ? `<li><button${cls} data-a="from" data-v="${i}" ${i === s.reached ? 'data-focus' : ''} style="--c1:${c1};--c2:${c2}"><b>${i + 1}</b><b>${esc(l.name)}</b><small>${esc(oath)}</small>${dots}</button></li>` : `<li><div><b>${i + 1}</b><b>Not reached yet</b></div></li>`; }).join('')}</ol><div class="row"><button class="alt" data-a="home">Back</button></div></section>`;
  }
  court(i, s) {
    const l = LORE[i], rv = RIVAL[i], broke = s.oaths.includes(rv) ? rv : s.oaths.length >= MAX_OATHS ? s.oaths[0] : -1;
    const n = s.oaths.length, slot = Math.min(MAX_OATHS, n - (s.oaths.includes(rv) ? 1 : 0) + 1), row = (a, b, c = '') => `<span><i class="${c}">${a}</i><em>${esc(b)}</em></span>`;
    return `<section class="court"><div><h2>${esc(l.sov)}</h2><q>${esc(l.says)}</q><div class="deal"><button class="yes" data-a="swear" style="--a:${i === 8 ? '#ffffff' : i === 6 ? '#28b0b8' : l.accent};--on:${dark(l.accent) && i !== 8 && i !== 6 ? '#fff' : '#120a06'}"><b>Swear to ${esc(mid(i))}</b>${row('+', l.boon)}${row('−', l.burden)}${row(slot, `${CALLS[i]}, once a world`, 'key')}${broke >= 0 ? row('×', `Ends your oath to ${mid(broke)}`) : ''}</button><button class="no" data-a="refuse" data-focus><b>Keep falling</b>${row('+', '70 experience')}</button></div><p class="fine">${n} of ${MAX_OATHS} oaths held</p></div></section>`;
  }
  crash(st, s, first, again = 'fall') {
    if (first) return `<section class="end hard"><div><h2>You hit the ground.</h2><p>You passed 117 people on the way down.</p><div class="row"><button class="go" data-a="fall" data-focus>Slower this time</button></div></div></section>`;
    const r = this.rankAt(s.xp); return `<section class="end hard"><div><h2>You hit the ground.</h2><p>${this.goal(s)}</p>${this.sum(st, r)}<div class="row"><button class="go" data-a="${again}" data-focus>Fall again</button><button class="alt" data-a="well">Choose a world</button><button class="alt" data-a="home">Quit</button></div></div></section>`;
  }
  rankAt(xp) { let r = 1; while (r < TOP && xp >= xpFor(r + 1)) r++; return r; }
  sum(st, r) { return `<div class="sum"><div><b>${span(st.real)}</b><span>real time</span></div><div><b>${span(st.world)}</b><span>game time</span></div><div><b>${st.met}</b><span>met</span></div><div><b>${r}</b><span>rank, out of 13${r > st.rank0 ? ` (up ${r - st.rank0})` : ''}</span></div><div><b>${pace(st.slowest)}</b><span>slowest speed</span></div></div>`; }
  landed(e, blink, s) {
    const who = s.oaths.map(mid), names = who.length > 1 ? `${who.slice(0, -1).join(', ')} and ${who[who.length - 1]}` : who[0];
    return `<section class="end"><div><h2>Solid ground.</h2><p>${blink ? 'All thirteen, in thirty seconds.' : who.length ? `${esc(names[0].toUpperCase() + names.slice(1))} will want a word eventually.` : 'You don’t owe anyone for it.'} Somebody has left a chair out.</p><div class="row"><button class="go" data-a="sit" data-focus>Sit down</button><button class="alt" data-a="leave">Leave it</button></div></div></section>`;
  }
  after(sat, st, s) { return `<section class="end"><div><h2>${sat ? 'The kettle’s on.' : 'You leave the chair.'}</h2><p>${sat ? 'You can hear it from out here.' : 'There’s already someone else up there.'}</p>${this.sum(st, this.rankAt(s.xp))}<div class="row"><button class="go" data-a="home" data-focus>Back to the top</button><button class="alt" data-a="strange">Other ways down</button></div></div></section>`; }
}
export { FAVOUR };
