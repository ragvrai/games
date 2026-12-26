import { View } from './view.js';
import { Stage } from './stage.js';
import { Game, blankSave, convert, STEP } from './game.js';
import { UI, pace, mid } from './ui.js';
import { Input } from './input.js';
import { Sound } from './sound.js';
import { Bot } from './bot.js';
import { LORE, CALLS, HOW } from './lore.js';
import { RANKS, TOP, REWIND_RANK, HASTE_RANK, clamp } from './time.js';

const KEY = 'thirteen-down', $ = s => document.querySelector(s), body = document.body;
let save = blankSave(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 1) save = { ...save, ...convert({ curve: 120, ...s }) }; } catch { /* a private window keeps nothing, and that is fine */ }
save.opts ||= { sound: true, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, steady: true };
if (!save.opts.eased) { save.opts.eased = 1; save.opts.steady = true; }     // the easier dial is now the normal one
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* see above */ } };

const ui = new UI(), snd = new Sound(); snd.on = save.opts.sound; ui.sound(snd.on);
let view, stage; try { view = new View($('#c')); } catch (e) { $('#boot').textContent = 'This game needs WebGL 2, and this browser would not start it.'; throw e; }
stage = new Stage(view); stage.calm = save.opts.calm;
let state = 'boot', demo = null, bot = new Bot(.95), paused = false, dying = 0, standing = 0, coach = 0, coachT = 0, wasSlow = false, moteN = 0;
const FOUND_BY = { vertigo: 'vertigo', self: 'self', call: 'call', hour: 'hour', rift: 'rift', rewind: 'echo', turn: 'turn', audience: 'court', landed: 'land' };
const demoSave = () => ({ ...blankSave(), xp: 1500, first: false });

const game = new Game({ save, build: (i, o) => stage.build(i, o), resume: (w, next) => stage.resume(w, next), emit: on });
const cur = () => state === 'demo' ? demo : game;
const calmOpt = () => { stage.calm = save.opts.calm; };

// ---- what happens when things happen ----
function on(k, d) {
  if (state !== 'fall') return;
  if (k in FOUND_BY) save.seen[FOUND_BY[k]] = 1;
  if (k === 'enter') { ui.title(d, game.short, game.w.mix); snd.world(d, game.w.mix); ui.streak(game.streak, game.need); if (d !== game.stats.from || game.stats.real > .1) { snd.play('enter'); stage.spark(LORE[d].sky[1], .55); stage.ripple(1.2); } snd.quiet = !!game.mods.mute; keep(); }
  else if (k === 'met') { snd.play('met'); if (d.kind === 'duet') save.seen.pair = 1; stage.ripple(1); stage.kick = 1; stage.spark(LORE[game.i].accent, .16); if (d.line !== '.') ui.say(d.line, 5.5); else ui.say('The cat looks at you.', 4); if (coach < 4) coach = 4; }
  else if (k === 'streak') ui.streak(d, game.need);
  else if (k === 'vertigo') { ui.streak(d || 4, d || 4); snd.play('vertigo'); stage.ripple(2); stage.kick = 1.6; ui.toast('Vertigo', '', 2.6); }
  else if (k === 'call') { snd.play('call'); ui.hush(); body.classList.add('calling'); stage.shakeA = 1.4; stage.ripple(2); ui.toast(LORE[d].short, '', 1.5); }
  else if (k === 'called') { snd.play('called'); body.classList.remove('calling'); stage.spark(LORE[d].accent, .75); stage.ripple(2); stage.kick = 1.4; stage.shakeA = 1; ui.toast(CALLS[d], '', 3); }
  else if (k === 'gathered') stage.kick = 1;
  else if (k === 'shield') { snd.play('drum', 1); stage.kick = 1; ui.toast('Blocked', '', 1.2); }
  else if (k === 'turn') { if (stage.calm) return; snd.play('turn'); if (!save.seen.turnTold) { save.seen.turnTold = 1; ui.toast('Down has moved', '', 3.4); } }
  else if (k === 'taken') { snd.play('caught'); snd.play('impact'); stage.spark('#1a0002', 1.4); dying = 1.1; state = 'dying'; body.classList.remove('falling'); ui.hush(); keep(); }
  else if (k === 'hour') { snd.play('hour'); stage.shakeA = 1; ui.queue = []; ui.toastT = .01; ui.gapT = 0; ui.toast('The Hour is coming', save.seen.hourTold ? '' : 'Let go', save.seen.hourTold ? 1.8 : 3.4); save.seen.hourTold = 1; }
  else if (k === 'escaped') { snd.play('fast'); ui.toast('It lost you', '', 1.4); }
  else if (k === 'caught') { snd.play('caught'); stage.hit = 1; stage.shakeA = 2.4; stage.spark('#3a0004', 1.1); ui.toast(d > 1.5 ? 'The Hour took two seconds' : 'The Hour caught you', '', 2.4); }
  else if (k === 'riftnear') { if (!save.seen.hole) { save.seen.hole = 1; ui.toast('Something is down that hole', '', 3.4); } }
  else if (k === 'rift') { snd.world(d); snd.play('enter'); stage.spark(LORE[d].sky[1], .8); stage.ripple(2); stage.kick = 1.4; ui.title(d, true, -1, game.hole > 1 ? `Through, ${game.hole} worlds deep` : 'Through a rift'); if (game.hole === 1 && !save.seen.holeTold) { save.seen.holeTold = 1; ui.toast('There’s another', '', 2.6); } }
  else if (k === 'loop') { save.seen.loop = 1; snd.play('back'); snd.play('note', 3 - d); stage.spark('#7fd0ff', .5); stage.ripple(1.6); stage.kick = 1.2; d && save.seen.loopTold ? 0 : ui.toast(d ? 'That’s you, just ahead' : 'The door has closed', '', d ? 2.6 : 1.4); save.seen.loopTold = 1; }
  else if (k === 'back') { snd.world(d, game.w.mix); snd.play('back'); stage.spark(LORE[d].sky[1], .7); stage.ripple(2); ui.title(d, true, -1, game.hole > 1 ? `Back from ${game.hole} worlds deep` : 'Back where you were'); }
  else if (k === 'self') { snd.play('note', 4); stage.ripple(.8); ui.say('That’s you, from last time.', 4.5); }
  else if (k === 'mote') snd.mote(moteN++);
  else if (k === 'note') snd.play('note', d);
  else if (k === 'sour') snd.play('sour');
  else if (k === 'hit') { snd.play('hit'); stage.hit = 1; stage.shakeA = 1.6; stage.spark('#ff5a4a', .25); ui.toast(d === 'struck' ? 'It was faster than you' : d === 'burned' ? 'Too close to the star' : `You hit ${d}`, '', 1.4); }
  else if (k === 'graze') { snd.play('graze'); stage.kick = .5; }
  else if (k === 'winded') { snd.play('winded'); ui.toast('Out of breath', '', 1.8); }
  else if (k === 'rank') { snd.play('rank'); stage.ripple(1.6); stage.spark('#ffb52e', .3); stage.diver.dress(save.oaths, d); ui.el.rank.classList.remove('up'); void ui.el.rank.offsetWidth; ui.el.rank.classList.add('up'); ui.toast(`Rank ${d}`, d === TOP ? 'You can stop' : `Slowest: ${pace(RANKS[d])}`, 2.8); if (d === REWIND_RANK) { ui.toast('You can go back', input.touch ? 'Rewind' : 'R', 4); $('#b-rewind').hidden = false; } if (d === HASTE_RANK) ui.toast('You can fall faster', input.touch ? 'The dial goes above 1x now' : 'Hold F', 4); keep(); }
  else if (k === 'rewind') { snd.play('rewind'); if (!save.seen.echoTold) { save.seen.echoTold = 1; ui.toast('You left an echo', '', 3.6); } }
  else if (k === 'norewind') ui.toast('Not enough breath to rewind', '', 1.4);
  else if (k === 'strike') { snd.play('strike'); stage.spark('#fff6d0', .8); stage.shakeA = 1.2; }
  else if (k === 'drum') { snd.play('drum', d.hits); stage.kick = 1; stage.shakeA = .5; stage.ripple(.8); }
  else if (k === 'audience') { body.classList.add('audience'); ui.hush(); snd.play('audience'); stage.ripple(2); input.clear(); setTimeout(() => { if (state === 'fall' && game.audience) ui.screen(ui.court(d, save), act); }, 1100); }
  else if (k === 'ignored') { if (d.kin) ui.say(`${LORE[d.i].short} let${d.i === 9 ? '' : 's'} you pass.`); else if (!game.short) ui.say(`${LORE[d.i].short} didn’t see you.`, 5); }
  else if (k === 'answered') { body.classList.remove('audience'); ui.clear(); snd.play(d.yes ? 'swear' : 'refuse'); stage.ripple(2); if (d.yes) { stage.spark(LORE[d.i].accent, .7); ui.toast(`Sworn to ${mid(d.i)}`, d.broken.length ? `${LORE[d.broken[0]].short} won’t forget it` : '', 3); } stage.diver.dress(save.oaths, game.rank); ui.oaths(save.oaths, i => game.call(i)); snd.quiet = !!game.mods.mute; steady(); keep(); }
  else if (k === 'ground') ui.toast('The ground', '', 4);
  else if (k === 'impact') { snd.play('impact'); stage.spark('#ffffff', 1.4); stage.shakeA = 3; dying = 1.1; state = 'dying'; body.classList.remove('falling'); ui.hush(); keep(); }
  else if (k === 'landed') { snd.play('landed'); ui.hush(); state = 'standing'; standing = 0; body.classList.remove('falling'); keep(); setTimeout(() => { if (state === 'standing') ui.screen(ui.landed(game.ending, game.kind === 'blink', save), act); }, 3200); }
}
function hover() {                                     // stopped, but still up in the air
  if (game.i !== 12 || !game.ground || game.kind === 'first') return; const m = game.left * game.w.V; if (game.clock.p >= .999 && m >= STEP && !hovered) { hovered = true; ui.queue = []; ui.toastT = .01; ui.gapT = 0; ui.toast('Too high to step off', '', 2.6); } else if (game.clock.p < .9) hovered = false;
}
let hovered = false;
function steady() { game.clock.steady = !!save.opts.steady; }

// ---- moving between screens ----
const input = new Input($('#c'), {
  active: () => state === 'fall' && !paused && !game.audience, rewind: () => game.tryRewind(), pause: () => { if (state === 'fall' && !game.audience) paused ? act('resume-now') : pause(); }, mute: () => mute(), call: k => { const i = save.oaths[k]; if (i !== undefined) game.call(i); }, blur: () => { if (state === 'fall' && !paused && !game.audience) pause(); },
  dialBox: () => { const r = $('#dial').getBoundingClientRect(); return { left: r.left, top: r.top + 12, height: r.height - 24 }; }, depth: () => {},
  confirm: () => { if (state === 'fall' && !paused && game.kind === 'first') return act('skip'); const b = document.activeElement?.closest?.('#screen button, #screen input') || $('#screen [data-focus]') || $('#screen button'); b?.click(); },
  back: () => { if (paused) act('resume-now'); else if (state === 'fall' && game.audience) $('#screen [data-a="refuse"]')?.click();      // never before the offer is on screen
    else { const b = $('#screen [data-a="back"], #screen [data-a="home"]'); b?.click(); } } });
if (input.touch) body.classList.add('touch');
function mute() { save.opts.sound = snd.toggle(); ui.sound(snd.on); keep(); }
function pause() { paused = true; body.classList.add('paused'); input.clear(); ui.screen(ui.help(input.touch, save, true, game), act); wire(); }
function wire() { for (const k of ['steady', 'calm']) { const e = $('#o-' + k); if (e) e.onchange = () => { save.opts[k] = e.checked; calmOpt(); if (state === 'fall') { game.setOaths(); steady(); } keep(); }; } }
function home() { state = 'demo'; paused = false; body.classList.remove('falling', 'audience', 'calling', 'paused', 'pale'); ui.hush(); ui.oaths([]); snd.quiet = false; demo = new Game({ save: demoSave(), build: (i, o) => stage.build(i, o), resume: (w, next) => stage.resume(w, next), emit: (k, d) => { if (k === 'enter' || k === 'rift' || k === 'back') { snd.world(d); stage.spark(LORE[d].sky[1], .5); } if (k === 'audience') setTimeout(() => demo.answer(false), 50); if (k === 'impact' || k === 'landed') demo.start('fall', 0); } }); demo.start('fall', (Math.random() * 12) | 0); demo.T = 2; stage.diver.dress([], 6); ui.screen(ui.home(save, input.touch), act); }
function fall(kind, from = 0, how = {}) { ui.clear(); state = 'fall'; paused = false; moteN = 0; body.classList.remove('audience', 'calling', 'paused'); body.classList.add('falling'); body.classList.toggle('intro', kind === 'first'); game.standing = 0; game.sitting = 0; ui.hush(); ui.fit(); stage.diver.dress(save.oaths, game.clock.rank); game.start(kind, from, how); steady(); stage.diver.dress(save.oaths, game.rank); ui.oaths(save.oaths, i => game.call(i)); $('#b-rewind').hidden = game.rank < REWIND_RANK; coach = kind === 'first' ? 10 : save.met[0]?.some(Boolean) ? 5 : 0; coachT = 0; if (kind === 'first') { ui.toast(input.touch ? 'Drag to steer' : 'Steer with the mouse or WASD', '', 3.4); ui.toast('', '', .1); } }
function act(a, v) {
  snd.wake(); snd.play('ui');
  if (a === 'skip') { save.first = false; keep(); fall('fall', 0); }
  else if (a === 'fall') fall(save.first ? 'first' : 'fall', 0); else if (a === 'resume' || a === 'from') fall('fall', +v); else if (a === 'blink') fall('blink', 0); else if (a === 'collide') fall('fall', 0, { collide: true }); else if (a === 'endless') fall('fall', (Math.random() * 12) | 0, { endless: true, collide: Math.random() < .5 }); else if (a === 'strange') ui.screen(ui.strange(save), act); else if (a === 'well') { if (state !== 'demo') home(); ui.screen(ui.well(save), act); }
  else if (a === 'journal') ui.screen(ui.journal(save, state === 'fall'), act); else if (a === 'back') { if (state === 'fall') pause(); else act('help'); }
  else if (a === 'help') { ui.screen(ui.help(input.touch, save, false), act); wire(); } else if (a === 'home') home(); else if (a === 'quit') { if (game.endless && game.mode === 'fall') game.end('left'); keep(); home(); } else if (a === 'resume-now') { paused = false; body.classList.remove('paused'); ui.clear(); }
  else if (a === 'swear' || a === 'refuse') game.answer(a === 'swear'); else if (a === 'sit' || a === 'leave') { if (a === 'sit') game.sitting = .001; ui.screen(ui.after(a === 'sit', game.stats, save), act); }
}
for (const b of document.querySelectorAll('#tools button')) b.addEventListener('click', () => b.blur());   // so Space goes back to being time
// A key held since before a screen opened must not press whatever that screen has focused.
let pressed = null; const presses = e => e.key === ' ' || e.key === 'Enter';
addEventListener('keydown', e => { if (!presses(e)) return; if (!e.repeat) pressed = e.target; else if (e.target.closest?.('#screen')) e.preventDefault(); }, true);
addEventListener('keyup', e => { if (presses(e) && e.target !== pressed && e.target.closest?.('#screen')) e.preventDefault(); }, true);
$('#b-skip').onclick = () => act('skip');
addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat && !e.target.closest?.('button') && state === 'fall' && !paused && game.kind === 'first') act('skip'); });
$('#b-pause').onclick = () => { snd.wake(); if (state === 'fall' && !game.audience) paused ? act('resume-now') : pause(); }; $('#b-sound').onclick = () => { snd.wake(); mute(); }; $('#b-rewind').onclick = () => game.tryRewind();
addEventListener('pointerdown', () => snd.wake()); addEventListener('keydown', () => snd.wake());
addEventListener('pagehide', () => { if (state === 'fall') keep(); });
document.addEventListener('visibilitychange', () => { snd.setSuspended(document.hidden); if (document.hidden && state === 'fall') keep(); if (document.hidden && state === 'fall' && !paused && !game.audience) pause(); });

// ---- a quiet voice for the first few minutes ----
function explain() {
  if (game.kind !== 'fall' || coach < 4 || game.stash || game.audience || ui.toastT > 0 || ui.queue.length) return; const f = game.focus, c = game.clock;
  if (f && !f.state && f.dy > -150 && f.dy < -20 && !save.seen['how-' + f.kind] && !(f.kind === 'duet' && game.rank < REWIND_RANK)) { save.seen['how-' + f.kind] = 1; ui.toast(...HOW[f.kind], 5); }
  else if (!save.seen.breath && c.breath < c.cap * .45) { save.seen.breath = 1; ui.toast('Slowing costs breath', 'The white bar by the dial', 4.5); }
  else if (!save.seen.streak && game.streak >= 2) { save.seen.streak = 1; ui.toast('Two in a row', '', 3.5); }
}
function teach(dt) {
  if (coach >= 5 || game.kind !== 'fall') return; coachT += dt; const c = game.clock, f = game.focus;
  if (coach === 0 && coachT > 2.2) { ui.toast(input.touch ? 'Drag the dial down to slow' : 'Hold Space or click to slow down', '', 60); coach = 1; }
  else if (coach === 1 && c.p > .1) { ui.queue = []; ui.toastT = .01; ui.gapT = 0; coach = 2; coachT = 0; }
  else if (coach === 2 && f && f.dy > -120) { ui.toast(...(save.opts.steady ? ['Into the ring, and keep holding', ''] : ['Stop the needle on the coloured mark', 'Then stay inside the ring']), 7); coach = 3; coachT = 0; }
  else if (coach === 4 && coachT > 1) { ui.toast('Let go to breathe', '', 5); coach = 5; }
}

// ---- the loop ----
let last = 0; function loop(now) {
  requestAnimationFrame(loop); const raw = now - last; last = now; const dt = clamp(raw / 1000, 0, .05); const g = cur(); if (!g?.w) return; if (!document.hidden) view.pace(raw);
  if (state === 'fall' && !paused && !game.audience) { game.update(dt, input.read(stage.cam, game.pos.y, stage.turned || 0)); teach(dt); explain(); hover(); const slow = game.clock.p > .06; if (slow !== wasSlow && game.rewind <= 0) { wasSlow = slow; snd.play(slow ? 'slow' : 'fast'); stage.ripple(slow ? 1 : .5); } if (state === 'fall') { ui.frame(game, stage.cam, dt, { depth: save.opts.steady ? 1 : input.depth, touch: input.touch, pale: game.i === 8 }); } body.classList.toggle('pale', game.i === 8 && state === 'fall'); }
  else {
    input.pollMenu();
    if (state === 'fall' && !paused && game.audience) game.update(dt, input.out);
    else if (state === 'demo') { const o = bot.drive(demo, dt); demo.update(dt, o); const w = 100 + 46 * clamp(demo.p, -.3, 1); ui.w += (w - ui.w) * (1 - Math.exp(-dt * 3)); document.documentElement.style.setProperty('--w', ui.w.toFixed(1)); }
    else if (state === 'dying') { dying -= dt; view.fx.uFade.value = clamp(1.2 - dying * 1.4, 0, 1); if (dying <= 0) { state = 'over'; ui.screen(game.mode === 'taken' ? ui.taken(game.stats, game, save) : ui.crash(game.stats, save, game.kind === 'first', game.kind === 'blink' ? 'blink' : game.collide ? 'collide' : 'fall'), act); } }
    else if (state === 'standing') { standing += dt; const s = game.standing = clamp(standing / 3, 0, 1), y0 = -game.w.len + 2.02; game.pos.y += (y0 - game.pos.y) * (1 - Math.exp(-dt * 1.7)); let tx = .6, tz = -2; if (game.sitting) { game.sitting = Math.min(1, game.sitting + dt * .55); tx = 3.62; tz = -7.95; } game.pos.x += (tx - game.pos.x) * dt * (game.sitting ? 1.8 : .8) * s; game.pos.z += (tz - game.pos.z) * dt * (game.sitting ? 1.8 : .8) * s; const damp = Math.exp(-dt * 3); game.vel.x *= damp; game.vel.z *= damp; game.clock.p = 1; game.focus = null; game.w.update(game, dt, 0); }
  }
  if (state !== 'dying' && state !== 'over') view.fx.uFade.value = 0;
  if (!(paused && state === 'fall')) stage.frame(g, dt);
  else stage.view.render(stage.scene);
  const s = ui.el.stick, k = input.stick; s.style.display = k && state === 'fall' ? 'block' : 'none'; if (k) { s.style.left = k.x0 + 'px'; s.style.top = k.y0 + 'px'; s.firstChild.style.transform = `translate(${k.x * 36}px,${k.y * 36}px)`; }
  snd.tick(dt, { playing: state === 'fall' && !paused, paused: paused && state === 'fall', tempo: paused ? 0 : g.tempo, dial: clamp(g.audience ? .8 : g.p, 0, 1), back: g.rewind > 0, near: !!g.focus?.held || g.vertigo > 0, hunt: state === 'fall' && !paused && g.hunt ? g.hunt.h : -1, rush: g.vertigo > 0 ? 1.5 : 1 });
}
(async () => {
  const bar = $('.boot .bar u');
  try { await Promise.race([Promise.all([document.fonts.load('800 40px Anybody'), document.fonts.load('600 14px "Instrument Sans"'), document.fonts.load('italic 700 40px Newsreader')]), new Promise(r => setTimeout(r, 800))]); } catch { /* system fonts will do */ }
  await stage.warm(k => { bar.style.transform = `scaleX(${k})`; });
  body.classList.remove('loading'); home(); last = performance.now(); requestAnimationFrame(loop);
})();
window.claude?.hot?.snapshot?.(() => save);
window.td = { game, stage, view, ui, save, act, input, get state() { return state; }, get demo() { return demo; } };
